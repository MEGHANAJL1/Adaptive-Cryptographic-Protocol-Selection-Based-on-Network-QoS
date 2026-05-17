const socket = io();

// Terminal Logger
function addLog(msg, type = 'INFO') {
    const logPanel = document.getElementById('terminal-logs');
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    
    let colorClass = 'text-gray-300';
    if (type === 'WARNING') colorClass = 'text-yellow-400';
    if (type === 'ERROR') colorClass = 'text-red-500';
    if (type === 'SUCCESS') colorClass = 'text-cyber-green';
    
    entry.innerHTML = `<span class="text-gray-500">[${new Date().toLocaleTimeString()}]</span> <span class="${colorClass}">[${type}]</span> ${msg}`;
    logPanel.appendChild(entry);
    logPanel.scrollTop = logPanel.scrollHeight;
}

socket.on('connect', () => {
    addLog('Successfully connected to simulation server.', 'SUCCESS');
});

socket.on('log', (data) => {
    let type = 'INFO';
    if (data.msg.includes('dropped') || data.msg.includes('error')) type = 'WARNING';
    if (data.msg.includes('successfully')) type = 'SUCCESS';
    addLog(data.msg, type);
});

// Store server keys locally
let serverKeys = {
    rsaReady: false,
    eccReady: false
};

socket.on('server_keys', (data) => {
    serverKeys.rsaReady = data.rsa_public_key_ready;
    serverKeys.eccReady = data.ecc_public_key_ready;
    addLog('Received server public keys. Ready for secure transmission.', 'INFO');
});

// Protocol Updates
socket.on('protocol_update', (data) => {
    document.getElementById('header-protocol').innerText = data.protocol;
    const badge = document.getElementById('header-sec-badge');
    badge.innerText = data.securityLevel;
    
    if (data.securityLevel === 'Medium') {
        badge.className = 'ml-2 text-xs px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded border border-yellow-400/30';
    } else if (data.securityLevel === 'High') {
        badge.className = 'ml-2 text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded border border-blue-400/30';
    } else {
        badge.className = 'ml-2 text-xs px-2 py-1 bg-green-500/20 text-cyber-green rounded border border-cyber-green/30';
    }
    
    document.getElementById('switch-reason').innerText = data.reason;
    window.currentProtocol = data.protocol;
});

// Cryptography Results
socket.on('encryption_complete', (data) => {
    document.getElementById('sender-crypto-details').classList.remove('hidden');
    document.getElementById('sender-proto-display').innerText = data.protocol;
    
    if (data.key) document.getElementById('sender-key-display').innerText = data.key;
    else if (data.encrypted_aes_key) document.getElementById('sender-key-display').innerText = data.encrypted_aes_key.substring(0, 50) + '...';
    else if (data.client_public_key) document.getElementById('sender-key-display').innerText = data.client_public_key.substring(0, 50) + '...';
    
    document.getElementById('sender-cipher-display').innerText = data.ciphertext;
    document.getElementById('sender-time-display').innerText = `Time: ${data.encryption_time_ms.toFixed(2)}ms`;
    
    // Add point to chart
    window.addChartData(data.protocol, data.encryption_time_ms);
});

socket.on('decryption_complete', (data) => {
    document.getElementById('receiver-time-display').innerText = `Time: ${data.decryption_time_ms.toFixed(2)}ms`;
    document.getElementById('decrypted-output').innerText = data.plaintext;
    addLog('Message decryption complete.', 'SUCCESS');
});

// Handle packet transmission from backend
socket.on('packetization_complete', async (data) => {
    const packets = data.packets;
    window.totalPackets = packets.length;
    window.receivedPackets = [];
    
    const reassemblyBar = document.getElementById('reassembly-bar');
    reassemblyBar.innerHTML = '';
    document.getElementById('reassembly-progress').innerText = `0/${window.totalPackets}`;
    
    // Receiver UI reset
    document.getElementById('receiver-cipher-display').innerText = '...';
    document.getElementById('receiver-proto-display').innerText = '...';
    document.getElementById('decrypted-output').innerText = '';
    document.getElementById('receiver-crypto-details').classList.add('opacity-50');

    // Simulate transmission
    const latency = parseInt(document.getElementById('slider-latency').value);
    const dropProb = parseInt(document.getElementById('slider-loss').value) / 100;
    
    let retransmissions = 0;

    for (let i = 0; i < packets.length; i++) {
        const p = packets[i];
        let delivered = false;
        
        while (!delivered) {
            const willDrop = Math.random() < dropProb;
            if (willDrop) addLog(`Packet ${p.seq_num} transmitting...`, 'INFO');
            
            const success = await window.topology.animatePacket(p, {
                isDropped: willDrop,
                isRetransmission: !willDrop && retransmissions > 0 && retransmissions === i ? true : false, // Simplistic visual logic
                latency: latency
            });
            
            if (success) {
                delivered = true;
                window.receivedPackets.push(p);
                addLog(`Packet ${p.seq_num} received.`, 'INFO');
                
                // Update Reassembly visual
                const block = document.createElement('div');
                block.className = 'reassembly-block';
                block.style.width = (100 / window.totalPackets) + '%';
                reassemblyBar.appendChild(block);
                document.getElementById('reassembly-progress').innerText = `${window.receivedPackets.length}/${window.totalPackets}`;
            } else {
                addLog(`Packet ${p.seq_num} dropped! Retransmitting...`, 'WARNING');
                retransmissions++;
            }
        }
    }
    
    // All received
    addLog(`All ${window.totalPackets} packets received. Reassembling...`, 'SUCCESS');
    
    // Send full data to backend for decryption (in reality receiver does this, here we mock it sending the assembled data)
    // Wait a little for visual effect
    setTimeout(() => {
        // Reassemble
        window.receivedPackets.sort((a, b) => a.seq_num - b.seq_num);
        let assembledStr = window.receivedPackets.map(p => p.payload).join('');
        
        try {
            const cryptoData = JSON.parse(assembledStr);
            cryptoData.protocol = window.currentProtocol;
            
            document.getElementById('receiver-crypto-details').classList.remove('opacity-50');
            document.getElementById('receiver-cipher-display').innerText = cryptoData.ciphertext;
            document.getElementById('receiver-proto-display').innerText = window.currentProtocol;
            
            socket.emit('decrypt_message', cryptoData);
        } catch (e) {
            addLog(`Error parsing reassembled data: ${e}`, 'ERROR');
        }
    }, 1000);
});
