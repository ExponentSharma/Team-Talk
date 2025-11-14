let stompClient = null;
let username = null;

// Connect to WebSocket
function connect() {
    username = document.getElementById('username').value.trim();
    if (!username) return;

      document.getElementById("currentUser").textContent = username;


    const socket = new SockJS('/chat'); // Match your controller's @MessageMapping
    stompClient = Stomp.over(socket);

    stompClient.connect({}, function () {
        // Hide join section, show chat section
        document.getElementById('joinSection').classList.remove('active');
        document.getElementById('chat-container').classList.add('active');

        // Subscribe to topic
        stompClient.subscribe('/topic/public', function (messageOutput) {
            const message = JSON.parse(messageOutput.body);
            showMessage(message);
        });

        // Send JOIN message
        stompClient.send("/app/chat.newUser", {}, JSON.stringify({
            sender: username,
            type: 'JOIN'
        }));

        //new users to join
        stompClient.subscribe('/topic/users', (message) => {
            const users = JSON.parse(message.body);
            updateOnlineUsers(users);
        });

    });
}

// Send Message
function sendMessage(event) {
    if (event.key === 'Enter') {
        const messageInput = document.getElementById('message');
        const messageContent = messageInput.value.trim();

        if (messageContent && stompClient) {
            const chatMessage = {
                sender: username,
                content: messageContent,
                type: 'CHAT'
            };

            stompClient.send("/app/chat.sendMessage", {}, JSON.stringify(chatMessage));
            messageInput.value = '';
        }
    }
}

// Show Message
function showMessage(message) {
    const messageArea = document.getElementById('messageArea');
    const messageElement = document.createElement('li');

    if (message.type === 'JOIN') {
        messageElement.classList.add('event-message');
        messageElement.textContent = `${message.sender} joined the chat`;
    } else if (message.type === 'LEAVE') {
        messageElement.classList.add('event-message');
        messageElement.textContent = `${message.sender} left the chat`;
    } else {
        messageElement.classList.add('chat-message');
        const usernameElement = document.createElement('strong');
        usernameElement.textContent = message.sender + ': ';
        messageElement.appendChild(usernameElement);
        messageElement.appendChild(document.createTextNode(message.content));
    }

    messageArea.appendChild(messageElement);
    messageArea.scrollTop = messageArea.scrollHeight;
}

function updateOnlineUsers(users) {
    document.getElementById('onlineUsersCount').textContent = users.length;

    const listDiv = document.getElementById('onlineUsersList');
    listDiv.innerHTML = "";

    users.forEach(u => {
        const div = document.createElement("div");
        div.className = "online-user-item";
        div.innerHTML = `
            <span class="avatar-small">${u.charAt(0).toUpperCase()}</span>
            <span>${u}</span>
        `;
        listDiv.appendChild(div);
    });
}

// reduces the user when leave the chat
window.addEventListener("beforeunload", function () {
    if (stompClient && username) {
        stompClient.send("/app/chat.leave", {}, JSON.stringify({
            sender: username,
            type: "LEAVE"
        }));
    }
});


