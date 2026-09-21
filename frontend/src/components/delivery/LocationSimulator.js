// ============================================================
// src/components/delivery/LocationSimulator.js
// ============================================================
// Simulates GPS movement from restaurant to customer.
// Used ONLY during development — replace with real GPS later.
//
// HOW IT WORKS:
// 1. Takes start (restaurant) and end (customer) coordinates
// 2. Divides the path into small steps
// 3. Every 3 seconds, moves one step closer
// 4. Calls onLocationUpdate() with new coordinates
// 5. Calls onArrived() when destination reached


export class LocationSimulator {
  constructor({ startLat, startLng, endLat, endLng, onLocationUpdate, onArrived, steps = 30 }) {
    this.startLat         = startLat;
    this.startLng         = startLng;
    this.endLat           = endLat;
    this.endLng           = endLng;
    this.onLocationUpdate = onLocationUpdate;
    this.onArrived        = onArrived;
    this.steps            = steps;
    this.currentStep      = 0;
    this.interval         = null;
    this.isRunning        = false;
  }

  // Calculate current position based on step
  _getCurrentPosition() {
    const progress = this.currentStep / this.steps;

    // Linear interpolation between start and end
    const lat = this.startLat + (this.endLat - this.startLat) * progress;
    const lng = this.startLng + (this.endLng - this.startLng) * progress;

    // Add tiny random variation to look realistic
    const jitter = 0.0001;
    const jitterLat = (Math.random() - 0.5) * jitter;
    const jitterLng = (Math.random() - 0.5) * jitter;

    // Simulate speed between 15-25 km/h
    const speed = 15 + Math.random() * 10;

    return {
      latitude:  lat + jitterLat,
      longitude: lng + jitterLng,
      speed,
      accuracy: 10,
    };
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.currentStep = 0;

    console.log("[LocationSimulator] Started");

    // Send first location immediately
    this.onLocationUpdate(this._getCurrentPosition());

    // Then update every 3 seconds
    this.interval = setInterval(() => {
      this.currentStep++;

      if (this.currentStep >= this.steps) {
        // Arrived at destination
        this.onLocationUpdate({
          latitude:  this.endLat,
          longitude: this.endLng,
          speed:     0,
          accuracy:  5,
        });
        this.stop();
        this.onArrived?.();
        console.log("[LocationSimulator] Arrived at destination");
        return;
      }

      this.onLocationUpdate(this._getCurrentPosition());
    }, 3000);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval  = null;
      this.isRunning = false;
      console.log("[LocationSimulator] Stopped");
    }
  }

  // Update destination (useful if customer changes address)
  updateDestination(endLat, endLng) {
    this.endLat = endLat;
    this.endLng = endLng;
  }
}

export default LocationSimulator;
