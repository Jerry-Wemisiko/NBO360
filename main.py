import threading
from ai_ml.anpr_service import ANPRProcessor
from backend.traffic_control.src.mqtt_service import TrafficMQTTService
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("NBO360")

def start_traffic_service():
    logger.info("Starting Traffic MQTT Service")
    traffic_service = TrafficMQTTService()
    traffic_service.start()

def start_anpr_service():
    logger.info("Starting ANPR Service")
    anpr = ANPRProcessor()
    anpr.process_image("samples/vehicle.jpg")  # Sample image

if __name__ == "__main__":
    # Start services in separate threads
    threading.Thread(target=start_traffic_service, daemon=True).start()
    threading.Thread(target=start_anpr_service, daemon=True).start()
    
    # Keep main thread alive
    while True:
        time.sleep(1)