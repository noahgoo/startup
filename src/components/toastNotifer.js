class FinishedQuizNotifier {
  handlers = [];

  constructor() {
    let port = window.location.port;
    const protocol = window.location.protocol === "http:" ? "ws" : "wss";
    this.socket = new WebSocket(
      `${protocol}://${window.location.hostname}:${port}/ws`,
    );

    this.socket.onmessage = async (msg) => {
      try {
        const event = JSON.parse(msg.data);
        this.handlers.forEach((h) => h(event));
      } catch {}
    };
  }

  send(msg) {
    if (this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(msg));
    } else {
      this.socket.addEventListener("open", () => this.socket.send(JSON.stringify(msg)), { once: true });
    }
  }
}

export const notifier = new FinishedQuizNotifier();
