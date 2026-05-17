def decide_protocol(latency, bandwidth, packet_loss, jitter):
    if packet_loss > 20 or latency > 300:
        reason = []
        if packet_loss > 20:
            reason.append("Packet loss > 20%")
        if latency > 300:
            reason.append("Latency > 300ms")
        return "AES", "Medium", " OR ".join(reason) + " → Switching to AES"
    elif 10 <= bandwidth <= 50:
        return "AES+RSA", "High", f"Bandwidth {bandwidth}Mbps is moderate → Switching to AES+RSA"
    else:
        return "ECC", "Very High", "Good network conditions → Switching to ECC"
