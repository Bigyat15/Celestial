import { Server as NetServer } from "http";
import { NextApiRequest, NextApiResponse } from "next";
import { Server as ServerIO } from "socket.io";
// Use the type for NextApiResponse that includes the socket server
export type NextApiResponseServerIo = NextApiResponse & {
  socket: any;
};

export const config = {
  api: {
    bodyParser: false,
  },
};

const ioHandler = (req: NextApiRequest, res: NextApiResponseServerIo) => {
  if (!res.socket.server.io) {
    const path = "/api/socket/io";
    const httpServer: NetServer = res.socket.server as any;
    const io = new ServerIO(httpServer, {
      path: path,

      addTrailingSlash: false,
    });

    // Handle connections
    io.on("connection", (socket) => {
      console.log("Client connected:", socket.id);

      socket.on("join_room", (roomId) => {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room ${roomId}`);
      });

      socket.on("send_message", (message) => {
        // Broadcast the message to the specific room (ensure roomId is a string)
        io.to(message.roomId.toString()).emit("receive_message", message);

        // If it's a customer message, notify admins
        if (message.senderType === "Customer") {
          io.to("admin").emit("new_customer_message", message);
        }
      });

      socket.on("disconnect", () => {
        console.log("Client disconnected:", socket.id);
      });
    });

    res.socket.server.io = io;
  }

  res.end();
};

export default ioHandler;
