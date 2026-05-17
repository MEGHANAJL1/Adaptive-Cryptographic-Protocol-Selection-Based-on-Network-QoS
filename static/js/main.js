// main.js - UI logic, Chart.js, Auto-simulation

// Initialize Chart
const ctx = document.getElementById('metricsChart').getContext('2d');
window.metricsChart = new Chart(ctx, {
    type: 'bar',
    data: {
        labels: ['AES', 'AES+RSA', 'ECC'],
        datasets: [{
            label: 'Avg Encryption Time (ms)',
            data: [0, 0, 0],
            backgroundColor: [
                'rgba(255, 0, 60, 0.5)',
                'rgba(0, 240, 255, 0.5)',
                'rgba(0, 255, 102, 0.5)'
            ],
            borderColor: [
                'rgba(255, 0, 60, 1)',
                'rgba(0, 240, 255, 1)',
                'rgba(0, 255, 102, 1)'
            ],
            borderWidth: 1
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: 'rgba(255, 255, 255, 0.5)' }
            },
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                ticks: { color: 'rgba(255, 255, 255, 0.5)' }
            }
        },
        plugins: {
            legend: { labels: { color: 'rgba(255, 255, 255, 0.7)' } }
        }
    }
});

let cryptoStats = {
    'AES': { totalTime: 0, count: 0 },
    'AES+RSA': { totalTime: 0, count: 0 },
    'ECC': { totalTime: 0, count: 0 }
};

window.addChartData = function(protocol, time) {
    if (cryptoStats[protocol]) {
        cryptoStats[protocol].totalTime += time;
        cryptoStats[protocol].count += 1;
        
        const avg = cryptoStats[protocol].totalTime / cryptoStats[protocol].count;
        const index = ['AES', 'AES+RSA', 'ECC'].indexOf(protocol);
        
        window.metricsChart.data.datasets[0].data[index] = avg;
        window.metricsChart.update();
    }
};

// UI Interaction
function updateQoS() {
    const latency = document.getElementById('slider-latency').value;
    const bandwidth = document.getElementById('slider-bandwidth').value;
    const loss = document.getElementById('slider-loss').value;
    const jitter = document.getElementById('slider-jitter').value;
    
    document.getElementById('val-latency').innerText = `${latency} ms`;
    document.getElementById('val-bandwidth').innerText = `${bandwidth} Mbps`;
    document.getElementById('val-loss').innerText = `${loss} %`;
    document.getElementById('val-jitter').innerText = `${jitter} ms`;
    
    // Update header condition visually
    const condEl = document.getElementById('header-network-cond');
    if (loss > 20 || latency > 300) {
        condEl.innerText = 'Poor';
        condEl.className = 'font-mono text-cyber-accent';
    } else if (bandwidth >= 10 && bandwidth <= 50) {
        condEl.innerText = 'Moderate';
        condEl.className = 'font-mono text-blue-400';
    } else {
        condEl.innerText = 'Optimal';
        condEl.className = 'font-mono text-cyber-green';
    }
    
    // Emit to backend for decision engine
    if(typeof socket !== 'undefined') {
        socket.emit('evaluate_qos', { latency, bandwidth, packetLoss: loss, jitter });
    }
}

['latency', 'bandwidth', 'loss', 'jitter'].forEach(id => {
    document.getElementById(`slider-${id}`).addEventListener('input', updateQoS);
});

document.getElementById('btn-encrypt-send').addEventListener('click', () => {
    const plaintext = document.getElementById('plaintext-input').value;
    if (!plaintext) {
        alert("Please enter a message");
        return;
    }
    
    if (window.currentProtocol) {
        socket.emit('send_message', {
            plaintext: plaintext,
            protocol: window.currentProtocol
        });
    } else {
        alert("Wait for protocol initialization.");
    }
});

// Auto Simulation Mode
let autoSimInterval;
let autoSendInterval;

document.getElementById('auto-sim-toggle').addEventListener('change', (e) => {
    if (e.target.checked) {
        // Start auto sim
        autoSimInterval = setInterval(() => {
            // Randomly adjust sliders slightly
            const l = Math.min(500, Math.max(0, parseInt(document.getElementById('slider-latency').value) + (Math.random() * 40 - 20)));
            const b = Math.min(100, Math.max(1, parseInt(document.getElementById('slider-bandwidth').value) + (Math.random() * 20 - 10)));
            const pl = Math.min(50, Math.max(0, parseInt(document.getElementById('slider-loss').value) + (Math.random() * 10 - 5)));
            
            document.getElementById('slider-latency').value = Math.floor(l);
            document.getElementById('slider-bandwidth').value = Math.floor(b);
            document.getElementById('slider-loss').value = Math.floor(pl);
            
            updateQoS();
        }, 3000);
        
        autoSendInterval = setInterval(() => {
            const msgs = ["SECURE COMM CHECK", "SYSTEM STATUS: GREEN", "UPDATING FIREWALL RULES", "KEY EXCHANGE INITIATED", "ROUTING TABLE UPDATED"];
            document.getElementById('plaintext-input').value = msgs[Math.floor(Math.random() * msgs.length)];
            document.getElementById('btn-encrypt-send').click();
        }, 8000);
        
    } else {
        clearInterval(autoSimInterval);
        clearInterval(autoSendInterval);
    }
});

// Init
setTimeout(updateQoS, 500);
