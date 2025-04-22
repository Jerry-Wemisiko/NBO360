import mqtt from 'mqtt';
import { createClient } from 'redis';
import mongoose from 'mongoose';

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/nbo360');

// Redis setup
const redis = createClient({ url: 'redis://localhost:6379' });
await redis.connect();

// MQTT setup
const mqttClient = mqtt.connect('mqtt://localhost:1883');

// Traffic light state machine
class TrafficLightController {
  private intersections: Map<string, {
    phase: 'green' | 'yellow' | 'red';
    timer: NodeJS.Timeout;
    vehicleCount: number;
  }> = new Map();

  constructor() {
    mqttClient.subscribe('traffic/+/sensors');
    mqttClient.on('message', (topic, payload) => {
      const intersection = topic.split('/')[1];
      const data = JSON.parse(payload.toString());
      this.updateIntersection(intersection, data.vehicleCount);
    });
  }

  private updateIntersection(id: string, count: number) {
    const current = this.intersections.get(id) || {
      phase: 'red',
      timer: setTimeout(() => {}, 0),
      vehicleCount: 0
    };

    clearTimeout(current.timer);
    current.vehicleCount = count;

    // Adaptive algorithm - adjust timing based on congestion
    const baseDuration = 30000; // 30s baseline
    const adaptiveDuration = Math.min(
      60000, // Max 60s
      Math.max(
        15000, // Min 15s
        baseDuration * (1 + current.vehicleCount / 50) // Scale with traffic
      )
    );

    this.intersections.set(id, current);
    this.cycleLights(id, adaptiveDuration);
  }

  private cycleLights(id: string, duration: number) {
    const intersection = this.intersections.get(id)!;
    
    // Transition to next phase
    if (intersection.phase === 'green') {
      intersection.phase = 'yellow';
      duration = 5000; // 5s yellow
    } else if (intersection.phase === 'yellow') {
      intersection.phase = 'red';
    } else {
      intersection.phase = 'green';
    }

    // Publish new state
    mqttClient.publish(`traffic/${id}/control`, JSON.stringify({
      light: intersection.phase,
      duration
    }));

    // Schedule next transition
    intersection.timer = setTimeout(() => this.cycleLights(id, duration), duration);
    this.intersections.set(id, intersection);
  }
}

new TrafficLightController();