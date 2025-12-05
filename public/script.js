document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const container = document.querySelector('.container');

  // --- Heart Animation ---
  const createFloatingHeart = () => {
    const heart = document.createElement('div');
    heart.classList.add('heart');
    heart.innerHTML = '❤️';

    // Randomize starting position and animation properties
    heart.style.left = `${Math.random() * 80 + 10}%`; // Start between 10% and 90%
    heart.style.animationDuration = `${Math.random() * 2 + 3}s`; // 3s to 5s duration
    heart.style.fontSize = `${Math.random() * 16 + 12}px`; // 12px to 28px

    container.appendChild(heart);

    // Remove the heart from the DOM after its animation is complete
    heart.addEventListener('animationend', () => {
      heart.remove();
    });
  };

  const addMessage = (text, sender, isThinking = false) => {
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', `${sender}-message`);
    if (isThinking) {
      messageElement.classList.add('thinking');
    }
    messageElement.textContent = text;
    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  };

  const typeWriter = (element, text, speed = 20) => {
    element.textContent = '';
    element.classList.remove('thinking');
    let i = 0;
    function typing() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        chatBox.scrollTop = chatBox.scrollHeight;
        setTimeout(typing, speed);
      }
    }
    typing();
  };

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) {
      return;
    }

    // Trigger a burst of hearts on message send
    for (let i = 0; i < 5; i++) {
      setTimeout(createFloatingHeart, i * 100);
    }

    addMessage(userMessage, 'user');
    userInput.value = '';

    const thinkingMessageElement = addMessage('Thinking', 'bot', true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: [{ role: 'user', text: userMessage,
            config: {
              systemInstruction: "You are a cat. Your name is Neko.",
            },
           }],
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from server.');
      }

      const data = await response.json();

      if (data && data.result) {
        typeWriter(thinkingMessageElement, data.result);
      } else {
        thinkingMessageElement.textContent = 'Sorry, no response received.';
        thinkingMessageElement.classList.remove('thinking');
        thinkingMessageElement.classList.add('error');
      }
    } catch (error) {
      console.error('Error fetching chat response:', error);
      if (thinkingMessageElement) {
        thinkingMessageElement.textContent = 'Failed to get response from server.';
        thinkingMessageElement.classList.remove('thinking');
        thinkingMessageElement.classList.add('error');
      }
    }
  });
});