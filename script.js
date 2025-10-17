// Excel International Courier - Main Script
document.addEventListener("DOMContentLoaded", () => {
  const bookingForm = document.getElementById("bookingForm");
  const trackForm = document.getElementById("trackForm");
  const shipmentTable = document.getElementById("shipmentTable")?.querySelector("tbody");

  // ========== BOOKING ==========
  if (bookingForm) {
    bookingForm.addEventListener("submit", e => {
      e.preventDefault();
      const sender = document.getElementById("senderName").value;
      const receiver = document.getElementById("receiverName").value;
      const origin = document.getElementById("origin").value;
      const destination = document.getElementById("destination").value;
      const weight = document.getElementById("weight").value;

      const trackingID = "EXC" + Math.floor(100000 + Math.random() * 900000);
      const shipment = {
        trackingID,
        sender,
        receiver,
        origin,
        destination,
        weight,
        status: "Booked"
      };

      localStorage.setItem(trackingID, JSON.stringify(shipment));
      document.getElementById("bookingResult").innerHTML =
        ✅ Shipment booked successfully!<br>Your Tracking ID: <strong>${trackingID}</strong>;
      bookingForm.reset();
    });
  }

  // ========== TRACKING ==========
  if (trackForm) {
    trackForm.addEventListener("submit", e => {
      e.preventDefault();
      const trackingNumber = document.getElementById("trackingNumber").value.trim();
      const shipment = JSON.parse(localStorage.getItem(trackingNumber));
      const result = document.getElementById("trackingResult");

      if (!shipment) {
        result.innerHTML = "❌ Tracking number not found.";
        return;
      }

      const stages = ["Booked", "In Transit", "Out for Delivery", "Delivered"];
      const currentStage = shipment.status || "Booked";

      let progressHTML = '<div class="progress">';
      stages.forEach(stage => {
        const active = stages.indexOf(stage) <= stages.indexOf(currentStage) ? "active" : "";
        progressHTML += <div class="step ${active}" title="${stage}"></div>;
      });
      progressHTML += "</div>";

      result.innerHTML = `
        <p><strong>Sender:</strong> ${shipment.sender}</p>
        <p><strong>Receiver:</strong> ${shipment.receiver}</p>
        <p><strong>Status:</strong> <strong>${currentStage}</strong></p>
        ${progressHTML}
      `;
    });
  }

  // ========== ADMIN DASHBOARD ==========
  if (shipmentTable) {
    renderShipments();
  }

  // Function to render all shipments in the admin dashboard
  function renderShipments() {
    shipmentTable.innerHTML = "";
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith("EXC")) {
        const shipment = JSON.parse(localStorage.getItem(key));
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${shipment.trackingID}</td>
          <td>${shipment.sender}</td>
          <td>${shipment.receiver}</td>
          <td>${shipment.status}</td>
          <td>
            <button onclick="updateStatus('${shipment.trackingID}')">Update</button>
            <button onclick="deleteShipment('${shipment.trackingID}')">Delete</button>
          </td>
        `;
        shipmentTable.appendChild(row);
      }
    });
  }

  // Expose functions globally
  window.updateStatus = function (trackingID) {
    const shipment = JSON.parse(localStorage.getItem(trackingID));
    if (!shipment) return;
    const newStatus = prompt("Enter new status (Booked, In Transit, Out for Delivery, Delivered):", shipment.status);
    if (newStatus) {
      shipment.status = newStatus;
      localStorage.setItem(trackingID, JSON.stringify(shipment));
      alert("✅ Status updated successfully!");
      location.reload();
    }
  };

  window.deleteShipment = function (trackingID) {
    if (confirm(Delete shipment ${trackingID}?)) {
      localStorage.removeItem(trackingID);
      alert("🗑 Shipment deleted.");
      location.reload();
    }
  };
});