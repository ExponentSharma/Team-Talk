package com.codingwallah.team_talk.registry;

import org.springframework.stereotype.Component;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class ActiveUserStore {

    private final Set<String> users = ConcurrentHashMap.newKeySet();

    public void addUser(String username) {
        users.add(username);
    }

    public void removeUser(String username) {
        users.remove(username);
    }

    public Set<String> getUsers() {
        return users;
    }
}
