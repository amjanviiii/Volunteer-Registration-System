/*
  STORAGE MODULE
  This file contains all functions that read and write application data.
  LocalStorage keeps data in this browser between page refreshes.
  IMPORTANT: This is suitable for a classroom prototype, not real sensitive data.
*/

const Storage = {
  // Convert stored JSON text back into JavaScript data.
  get(key, fallback = []) {
    try {
      const savedValue = localStorage.getItem(key);
      return savedValue ? JSON.parse(savedValue) : fallback;
    } catch (error) {
      console.error("Could not read local data:", error);
      return fallback;
    }
  },

  // Convert JavaScript data into JSON text and save it in the browser.
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  // Add starter users and events only the first time the app is opened.
  seed() {
    if (!localStorage.getItem("vh_users")) {
      this.set("vh_users", [
        { id: "u1", name: "System Administrator", email: "admin@demo.com", phone: "9999999999", skills: "Management", password: "Admin123", role: "Admin" },
        { id: "u2", name: "Event Coordinator", email: "coordinator@demo.com", phone: "8888888888", skills: "Event planning", password: "Coord123", role: "Coordinator" },
        { id: "u3", name: "Demo Volunteer", email: "volunteer@demo.com", phone: "7777777777", skills: "Teaching, teamwork", password: "Vol12345", role: "Volunteer" }
      ]);
    }

    if (!localStorage.getItem("vh_events")) {
      this.set("vh_events", [
        { id: "e1", title: "Community Clean-up Drive", date: "2027-01-15", location: "City Park", slots: 25, description: "Help clean and maintain a local public space.", status: "Open" },
        { id: "e2", title: "Weekend Teaching Support", date: "2027-01-20", location: "Community Learning Centre", slots: 12, description: "Support school students with basic learning activities.", status: "Open" },
        { id: "e3", title: "Tree Plantation Activity", date: "2027-02-02", location: "Green Valley", slots: 30, description: "Participate in a local tree plantation programme.", status: "Open" }
      ]);
    }

    if (!localStorage.getItem("vh_registrations")) this.set("vh_registrations", []);
    if (!localStorage.getItem("vh_notifications")) this.set("vh_notifications", []);
  },

  // Create a simple unique ID for records in this demo application.
  makeId(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
};

// Prepare demo data as soon as this script loads.
Storage.seed();
