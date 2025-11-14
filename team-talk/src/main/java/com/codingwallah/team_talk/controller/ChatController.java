package com.codingwallah.team_talk.controller;

import com.codingwallah.team_talk.model.ChatMessage;
import com.codingwallah.team_talk.model.MessageType;
import com.codingwallah.team_talk.registry.ActiveUserStore;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;


import java.util.Set;

// ChatController.java
@Controller
public class ChatController {

    @Autowired
    private ActiveUserStore activeUserStore;

    @MessageMapping("/chat.newUser")
    @SendTo("/topic/users")   // broadcast user list
    public Set<String> newUser(@Payload ChatMessage message) {
        activeUserStore.addUser(message.getSender());
        return activeUserStore.getUsers();
    }

    @MessageMapping("/chat.leave")
    @SendTo("/topic/users")
    public Set<String> userLeft(@Payload ChatMessage message) {
        activeUserStore.removeUser(message.getSender());
        return activeUserStore.getUsers();
    }

    @MessageMapping("/chat.sendMessage")
    @SendTo("/topic/public")
    public ChatMessage sendMessage(@Payload ChatMessage message) {
          return message;
    }

    @GetMapping("/")
    public String home() {
        return "chat";
    }
}
