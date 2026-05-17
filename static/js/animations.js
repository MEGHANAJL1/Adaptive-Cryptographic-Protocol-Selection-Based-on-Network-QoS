// Topology and Animation Logic

class TopologyMap {
    constructor() {
        this.container = document.getElementById('topology-container');
        this.svgLines = document.getElementById('topology-lines');
        this.packetLayer = document.getElementById('packet-layer');
        
        this.nodes = {
            sender: document.getElementById('node-sender'),
            receiver: document.getElementById('node-receiver'),
            attacker: document.getElementById('node-attacker')
        };
        
        this.drawLines();
        window.addEventListener('resize', () => this.drawLines());
    }

    getCenterPos(element) {
        const rect = element.getBoundingClientRect();
        const containerRect = this.container.getBoundingClientRect();
        return {
            x: rect.left - containerRect.left + rect.width / 2,
            y: rect.top - containerRect.top + rect.height / 2
        };
    }

    drawLines() {
        const senderPos = this.getCenterPos(this.nodes.sender);
        const receiverPos = this.getCenterPos(this.nodes.receiver);
        const attackerPos = this.getCenterPos(this.nodes.attacker);
        
        this.svgLines.innerHTML = `
            <line x1="${senderPos.x}" y1="${senderPos.y}" x2="${receiverPos.x}" y2="${receiverPos.y}" class="topology-line" />
            <line x1="${(senderPos.x + receiverPos.x)/2}" y1="${(senderPos.y + receiverPos.y)/2}" x2="${attackerPos.x}" y2="${attackerPos.y}" class="topology-line" stroke-dasharray="2,5" stroke="rgba(255,0,60,0.3)" />
        `;
    }

    animatePacket(packetData, options = {}) {
        return new Promise((resolve) => {
            const { isDropped = false, isRetransmission = false, latency = 100 } = options;
            
            const senderPos = this.getCenterPos(this.nodes.sender);
            const receiverPos = this.getCenterPos(this.nodes.receiver);
            
            const packet = document.createElement('div');
            packet.className = 'packet';
            if (isRetransmission) packet.style.boxShadow = '0 0 10px #ffff00'; // Yellow for retransmit
            
            packet.style.left = senderPos.x + 'px';
            packet.style.top = senderPos.y + 'px';
            this.packetLayer.appendChild(packet);
            
            // Send copy to attacker
            this.animateToAttacker(packetData);

            const duration = Math.max(300, latency * 2); // Min 300ms visual duration
            
            if (isDropped) {
                // Animate to middle then drop
                const midX = (senderPos.x + receiverPos.x) / 2;
                const midY = (senderPos.y + receiverPos.y) / 2;
                
                const animation = packet.animate([
                    { left: senderPos.x + 'px', top: senderPos.y + 'px' },
                    { left: midX + 'px', top: midY + 'px' }
                ], { duration: duration / 2, easing: 'linear' });
                
                animation.onfinish = () => {
                    packet.classList.add('dropped');
                    setTimeout(() => {
                        packet.remove();
                        resolve(false); // Did not arrive
                    }, 500);
                };
            } else {
                // Full animation to receiver
                const animation = packet.animate([
                    { left: senderPos.x + 'px', top: senderPos.y + 'px' },
                    { left: receiverPos.x + 'px', top: receiverPos.y + 'px' }
                ], { duration: duration, easing: 'linear' });
                
                animation.onfinish = () => {
                    packet.remove();
                    // Pulse receiver
                    this.nodes.receiver.querySelector('div').animate([
                        { transform: 'scale(1)', boxShadow: '0 0 15px rgba(0,255,102,0.5)' },
                        { transform: 'scale(1.1)', boxShadow: '0 0 30px rgba(0,255,102,1)' },
                        { transform: 'scale(1)', boxShadow: '0 0 15px rgba(0,255,102,0.5)' }
                    ], { duration: 300 });
                    resolve(true); // Arrived successfully
                };
            }
        });
    }

    animateToAttacker(packetData) {
        const senderPos = this.getCenterPos(this.nodes.sender);
        const receiverPos = this.getCenterPos(this.nodes.receiver);
        const attackerPos = this.getCenterPos(this.nodes.attacker);
        
        const midX = (senderPos.x + receiverPos.x) / 2;
        const midY = (senderPos.y + receiverPos.y) / 2;
        
        const packet = document.createElement('div');
        packet.className = 'packet';
        packet.style.background = '#ff003c';
        packet.style.boxShadow = '0 0 5px #ff003c';
        
        packet.style.left = midX + 'px';
        packet.style.top = midY + 'px';
        this.packetLayer.appendChild(packet);
        
        const animation = packet.animate([
            { left: midX + 'px', top: midY + 'px' },
            { left: attackerPos.x + 'px', top: attackerPos.y + 'px' }
        ], { duration: 400, easing: 'ease-out' });
        
        animation.onfinish = () => {
            packet.remove();
            // Pulse attacker node
            this.nodes.attacker.querySelector('div').animate([
                { transform: 'scale(1)', boxShadow: '0 0 15px rgba(255,0,60,0.5)' },
                { transform: 'scale(1.1)', boxShadow: '0 0 30px rgba(255,0,60,1)' },
                { transform: 'scale(1)', boxShadow: '0 0 15px rgba(255,0,60,0.5)' }
            ], { duration: 300 });
            
            // Add to eavesdropper log
            const logPanel = document.getElementById('attacker-log');
            const entry = document.createElement('div');
            entry.className = 'text-gray-500 mb-1';
            entry.innerHTML = `<span class="text-cyber-accent">[INTERCEPT]</span> Pkt ${packetData.seq_num}: ${packetData.payload.substring(0, 20)}...`;
            logPanel.prepend(entry);
        };
    }
}

window.topology = new TopologyMap();
