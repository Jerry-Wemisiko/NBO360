import paho.mqtt.client as mqtt
from pymongo import MongoClient
import json
import redis

class TrafficMQTTService:
    def __init__(self):
        self.mongo = MongoClient("mongodb://localhost:27017/")
        self.redis = redis.Redis(host='localhost', port=6379)
        self.mqtt_client = mqtt.Client()
        
        self.mqtt_client.on_connect = self.on_connect
        self.mqtt_client.on_message = self.on_message

    def on_connect(self, client, userdata, flags, rc):
        print("Connected to MQTT with result code "+str(rc))
        client.subscribe("traffic/sensors/#")

    def on_message(self, client, userdata, msg):
        try:
            data = json.loads(msg.payload.decode())
            self.process_traffic_data(msg.topic, data)
        except json.JSONDecodeError as e:
            print(f"Error decoding message: {e}")

    def process_traffic_data(self, topic, data):
        intersection_id = topic.split('/')[-1]
        
        # Store in Redis for real-time access
        self.redis.set(f"traffic:{intersection_id}", json.dumps(data))
        
        # Archive in MongoDB
        self.mongo.nbo360.traffic.insert_one({
            **data,
            "intersection": intersection_id,
            "timestamp": data.get("timestamp", int(time.time()))
        })

    def start(self):
        self.mqtt_client.connect("localhost", 1883, 60)
        self.mqtt_client.loop_forever()

if __name__ == "__main__":
    service = TrafficMQTTService()
    service.start()