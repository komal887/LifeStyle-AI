
        // DOM Elements
        const messageInput = document.getElementById('messageInput');
        const sendButton = document.getElementById('sendButton');
        const chatMessages = document.getElementById('chatMessages');
        const quickActionButtons = document.querySelectorAll('.quick-action-btn');
        const callModal = document.getElementById('callModal');
        const scheduleCallBtn = document.getElementById('scheduleCall');
        const cancelCallBtn = document.getElementById('cancelCall');
        const callScheduleForm = document.getElementById('callScheduleForm');
        const historyBtn = document.getElementById('historyBtn');
        const profileIcon = document.getElementById('profileIcon');
        const careModeToggle = document.getElementById('careModeToggle');
        const quickActionsContainer = document.getElementById('quickActions');
        const chatHistoryBtn = document.getElementById('chatHistoryBtn');

        // Chat state
        let isTyping = false;
        let messageHistory = []; // Start fresh always
        let currentAIResponse = null;
        let currentCareMode = 'general';

        // Placeholder for n8n webhook URL
        const N8N_WEBHOOK_URL = 'https://n8n.example.com/webhook/your-unique-id';

        // Quick action messages based on mode
        const quickActions = {
            general: [
                { message: 'What is a healthy diet?', text: 'Healthy Diet', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>` },
                { message: 'Tips for better sleep', text: 'Better Sleep', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>` },
                { message: 'How to manage stress?', text: 'Stress Management', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v6c0 1.1.9 2 2 2h5v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-6z"/></svg>` },
            ],
            personalized: [
                { message: 'What is a good diet for my body type?', text: 'Diet Plan', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>` },
                { message: 'Help me plan my fitness routine', text: 'Fitness Plan', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.66V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h5.34"/> <polygon points="18 2 22 6 12 16 8 16 8 12 18 2"/></svg>` },
                { message: 'How can I improve my daily routine?', text: 'Daily Routine', icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v6c0 1.1.9 2 2 2h5v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2h-6z"/></svg>` },
            ],
        };
        
        // This is the correct API key for the Gemini API
        const GEMINI_API_KEY = "AIzaSyCls0wEiOJU4yrUxD0fU7ShxPQJz9ghOaQ";
        const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${GEMINI_API_KEY}`;

        // Simple Local Storage for Demo
        class LifestyleStorage {
            constructor() {
                this.storageKey = 'lifestyle_data';
            }
            
            saveCall(callData) {
                const calls = this.getCalls();
                calls.push({
                    id: Date.now(),
                    ...callData,
                    status: 'scheduled',
                    createdAt: new Date().toISOString()
                });
                try {
                    localStorage.setItem(this.storageKey, JSON.stringify(calls));
                } catch (e) {
                    console.error('Storage error:', e);
                }
            }
            
            getCalls() {
                try {
                    const data = localStorage.getItem(this.storageKey);
                    return data ? JSON.parse(data) : [];
                } catch (e) {
                    console.error('Storage retrieval error:', e);
                    return [];
                }
            }
            
            getCallHistory() {
                return this.getCalls().slice(-10); // Last 10 calls
            }
        }

        // Initialize storage
        const storage = new LifestyleStorage();

        // Initialize the application
        document.addEventListener('DOMContentLoaded', () => {
            initializeEventListeners();
            focusMessageInput();
            setMinDateTime();
            updateSendButtonState();
            updateQuickActions();
            loadChatHistory(); // Load chat history based on context
            console.log('🌟 Lifestyle AI Assistant Initialized');
        });

        // Event Listeners
        function initializeEventListeners() {
            // Send message events
            sendButton.addEventListener('click', handleSendMessage);
            messageInput.addEventListener('keypress', handleKeyPress);
            messageInput.addEventListener('input', handleInputChange);

            // Care mode toggle
            careModeToggle.addEventListener('click', handleModeToggle);

            // Modal events
            cancelCallBtn.addEventListener('click', closeCallModal);
            scheduleCallBtn.addEventListener('click', handleScheduleCall);
            callModal.addEventListener('click', (e) => {
                if (e.target === callModal) closeCallModal();
            });

            // History buttons
            historyBtn.addEventListener('click', showCallHistory);
            chatHistoryBtn.addEventListener('click', () => {
                // Save current session before navigating
                if (messageHistory.length > 0) {
                    const allHistory = JSON.parse(localStorage.getItem('chatHistory') || '[]');
                    allHistory.push(...messageHistory);
                    localStorage.setItem('chatHistory', JSON.stringify(allHistory));
                }
                window.location.href = 'chat-history.html';
            });

            // Profile link
            profileIcon.addEventListener('click', () => {
                window.location.href = '/myprofile';
            });

            // Keyboard navigation
            document.addEventListener('keydown', handleKeyboardNavigation);
        }

        // Phone Number Validation
        function validatePhoneNumber(phone) {
            const indianPhoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
            return indianPhoneRegex.test(phone.replace(/\s/g, ''));
        }

        // Form Validation
        function validateCallForm() {
            const phone = document.getElementById('phoneNumber').value.trim();
            const time = document.getElementById('scheduledTime').value;
            const name = document.getElementById('patientName').value.trim();
            
            if (!name) {
                showMessage('Please enter your name', 'error');
                return false;
            }
            
            if (!validatePhoneNumber(phone)) {
                showMessage('Please enter a valid Indian phone number', 'error');
                return false;
            }
            
            const scheduledDate = new Date(time);
            const now = new Date();
            
            if (scheduledDate <= now) {
                showMessage('Please select a future date and time', 'error');
                return false;
            }
            
            return true;
        }

        // Message handling
        async function handleSendMessage() {
            const message = messageInput.value.trim();
            if (message && !isTyping) {
                sendUserMessage(message);
                messageInput.value = '';
                updateSendButtonState();
                await getAIResponse(message);
            }
        }

        function handleKeyPress(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
        }

        function handleInputChange() {
            updateSendButtonState();
        }

        function updateSendButtonState() {
            const hasText = messageInput.value.trim().length > 0;
            sendButton.disabled = !hasText || isTyping;

            if (hasText && !isTyping) {
                sendButton.style.opacity = '1';
                sendButton.style.transform = 'scale(1)';
            } else {
                sendButton.style.opacity = '0.6';
                sendButton.style.transform = 'scale(0.95)';
            }
        }

        function sendUserMessage(message) {
            addMessage(message, 'user');
            messageHistory.push({ role: 'user', content: message, timestamp: new Date().toISOString() });
        }
        
        // Handle mode toggle
        function handleModeToggle(e) {
            const target = e.target;
            if (target.classList.contains('toggle-btn')) {
                document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
                target.classList.add('active');
                currentCareMode = target.dataset.mode;
                updateChatInterface();
                updateQuickActions();
            }
        }
        
        // Update welcome message and quick actions
        function updateChatInterface() {
            // Clear current messages but keep loaded history if any
            if (messageHistory.length === 0) {
                chatMessages.innerHTML = '';
                let welcomeMessage = "Hello! I can provide general health and wellness advice. What would you like to know about?";
                if (currentCareMode === 'personalized') {
                    welcomeMessage = "Hello! I'm your personal AI lifestyle assistant. How can I help you today?";
                }
                const initialMessageDiv = document.createElement('div');
                initialMessageDiv.className = 'welcome-message';
                initialMessageDiv.innerHTML = `
                    <div class="bot-avatar">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                            <path d="M2 17l10 5 10-5"/>
                            <path d="M2 12l10 5 10-5"/>
                        </svg>
                    </div>
                    <div class="message-content">
                        <h3>Welcome to Lifestyle AI</h3>
                        <p>${welcomeMessage}</p>
                    </div>
                `;
                chatMessages.appendChild(initialMessageDiv);
            }
        }

        // Update quick actions
        function updateQuickActions() {
            quickActionsContainer.innerHTML = '';
            const actions = quickActions[currentCareMode];
            actions.forEach(action => {
                const button = document.createElement('button');
                button.className = 'quick-action-btn';
                button.innerHTML = `${action.icon} ${action.text}`;
                button.setAttribute('data-message', action.message);
                button.addEventListener('click', handleQuickAction);
                quickActionsContainer.appendChild(button);
            });
        }
        
        // AI Response Function
        async function getAIResponse(userMessage) {
            showTypingIndicator();

            let retries = 0;
            const maxRetries = 3;
            const baseDelay = 1000;

            let systemPrompt = '';
            if (currentCareMode === 'general') {
                systemPrompt = "You are a general health and wellness assistant. Provide concise, safe, and positive advice. Do not act as a medical professional. Stick to general knowledge.";
            } else {
                systemPrompt = "You are a personalized lifestyle assistant. Your responses should be empathetic, positive, and tailored, offering actionable advice based on user goals. Always include a call to action at the end to schedule a reminder. Do not act as a medical professional. Stick to general knowledge.";
            }
            
            const payload = {
                contents: [{ parts: [{ text: userMessage }] }],
                systemInstruction: { parts: [{ text: systemPrompt }] },
            };

            while (retries < maxRetries) {
                try {
                    const response = await fetch(GEMINI_API_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });

                    if (response.ok) {
                        const result = await response.json();
                        const botResponse = result.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't generate a response. Please try again.";
                        hideTypingIndicator();
                        
                        // Check if response is from personalized mode and includes a call to action
                        const canSchedule = currentCareMode === 'personalized' && botResponse.toLowerCase().includes('reminder');
                        
                        addMessage(botResponse, 'bot', canSchedule);
                        messageHistory.push({ role: 'assistant', content: botResponse, timestamp: new Date().toISOString() });
                        
                        // Store AI response for scheduling
                        currentAIResponse = {
                            userQuery: userMessage,
                            aiResponse: botResponse
                        };

                        return;
                    } else if (response.status === 429) {
                        retries++;
                        const delay = baseDelay * Math.pow(2, retries);
                        await new Promise(resolve => setTimeout(resolve, delay));
                    } else {
                        throw new Error(`API error: ${response.status}`);
                    }
                } catch (error) {
                    console.error('Error fetching AI response:', error);
                    retries++;
                    const delay = baseDelay * Math.pow(2, retries);
                    await new Promise(resolve => setTimeout(resolve, delay));
                }
            }
            hideTypingIndicator();
            addMessage("I'm having trouble connecting to the AI assistant. Please try again later.", 'bot');
        }

        function addMessage(content, sender, canScheduleCall = false) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;

            const avatar = document.createElement('div');
            avatar.className = `message-avatar ${sender}`;

            const avatarIcon = sender === 'bot' ?
                `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                    <path d="M2 17l10 5 10-5"/>
                    <path d="M2 12l10 5 10-5"/>
                </svg>` :
                `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                </svg>`;

            avatar.innerHTML = avatarIcon;

            const bubble = document.createElement('div');
            bubble.className = `message-bubble ${sender}`;
            bubble.innerHTML = marked.parse(content);

            // Add call scheduling button for bot messages with health advice
            if (canScheduleCall && sender === 'bot') {
                const callButton = document.createElement('button');
                callButton.className = 'call-schedule-btn';
                callButton.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                    </svg>
                    Schedule Reminder
                `;
                callButton.addEventListener('click', openCallModal);
                bubble.appendChild(callButton);
            }

            messageDiv.appendChild(avatar);
            messageDiv.appendChild(bubble);
            chatMessages.appendChild(messageDiv);
            scrollToBottom();
        }

        // Load chat history - only when specifically requested from history page
        function loadChatHistory() {
            const urlParams = new URLSearchParams(window.location.search);
            const shouldLoad = urlParams.get('load');
            
            if (shouldLoad) {
                try {
                    const tempHistory = localStorage.getItem('tempChatHistory');
                    if (tempHistory) {
                        messageHistory = JSON.parse(tempHistory);
                        localStorage.removeItem('tempChatHistory'); // Clear temp storage
                        
                        // Render loaded messages
                        chatMessages.innerHTML = '';
                        messageHistory.forEach(msg => {
                            const messageDiv = document.createElement('div');
                            messageDiv.className = `message ${msg.role === 'user' ? 'user' : 'bot'}`;
                            const avatar = document.createElement('div');
                            avatar.className = `message-avatar ${msg.role === 'user' ? 'user' : 'bot'}`;
                            const avatarIcon = msg.role === 'bot' ?
                                `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>` :
                                `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
                            avatar.innerHTML = avatarIcon;
                            const bubble = document.createElement('div');
                            bubble.className = `message-bubble ${msg.role === 'user' ? 'user' : 'bot'}`;
                            bubble.innerHTML = marked.parse(msg.content);
                            messageDiv.appendChild(avatar);
                            messageDiv.appendChild(bubble);
                            chatMessages.appendChild(messageDiv);
                        });
                        scrollToBottom();
                        
                        // Clear URL parameter
                        window.history.replaceState({}, document.title, window.location.pathname);
                        return;
                    }
                } catch (e) {
                    console.error("Failed to load temporary chat history.", e);
                }
            }
            
            // Show fresh welcome message if no history loaded
            updateChatInterface();
        }

        // Call History
        function showCallHistory() {
            const calls = storage.getCalls();
            let historyHTML = '<h3>📱 Recent Reminders</h3>';
            
            if (calls.length === 0) {
                historyHTML += '<p>No reminders scheduled yet.</p>';
            } else {
                calls.forEach(call => {
                    const typeIcon = call.reminderType === 'call' ? '📞' : 
                                   call.reminderType === 'whatsapp' ? '💬' : '📱';
                    const typeLabel = call.reminderType === 'call' ? 'Call' : 
                                    call.reminderType === 'whatsapp' ? 'WhatsApp' : 'SMS';
                    
                    historyHTML += `
                        <div class="history-item">
                            <strong>👤 ${call.patientName}</strong><br>
                            ${typeIcon} ${call.phoneNumber} (${typeLabel})<br>
                            ⏰ ${new Date(call.scheduledTime).toLocaleString()}<br>
                            <span class="status-scheduled">Scheduled</span>
                        </div>
                    `;
                });
            }
            
            addMessage(historyHTML, 'bot');
        }

            // Modal Functions
            function openCallModal() {
                callModal.classList.add('active');
                document.getElementById('phoneNumber').focus();
            }

            function closeCallModal() {
                callModal.classList.remove('active');
                callScheduleForm.reset();
            }

            function setMinDateTime() {
                const now = new Date();
                const offset = now.getTimezoneOffset() * 60000;
                const localTime = new Date(now.getTime() - offset);
                const minDateTime = localTime.toISOString().slice(0, 16);
                document.getElementById('scheduledTime').min = minDateTime;
            }

            // Call Scheduling Function
            async function handleScheduleCall() {
                if (!validateCallForm()) return;

                const reminderType = document.querySelector('input[name="reminderType"]:checked').value;
                const phoneNumber = document.getElementById('phoneNumber').value;
                const scheduledTime = document.getElementById('scheduledTime').value;
                const patientName = document.getElementById('patientName').value;
                
                const payload = {
                    phoneNumber,
                    scheduledTime,
                    patientName,
                    reminderType,
                    userQuery: currentAIResponse.userQuery || '',
                    aiResponse: currentAIResponse.aiResponse || ''
                };

                try {
                    const response = await scheduleCallViaWebhook(payload);
                    
                    if (response.success) {
                        storage.saveCall({ phoneNumber, scheduledTime, patientName, reminderType });

                        const reminderTypeText = reminderType === 'call' ? 'Voice call' : 
                                            reminderType === 'whatsapp' ? 'WhatsApp message' : 'SMS';
                        showMessage(`${reminderTypeText} reminder scheduled successfully!`, 'success');
                        closeCallModal();
                        
                        const confirmationMessage = `✅ **${reminderTypeText} Reminder Scheduled**
                        
    📞 **Phone:** ${phoneNumber}
    ⏰ **Time:** ${new Date(scheduledTime).toLocaleString()}
    👤 **Name:** ${patientName}
    📱 **Type:** ${reminderType.toUpperCase()}
    <p>I'll send you a ${reminderTypeText.toLowerCase()} with personalized reminders. Stay healthy! 🌟</p>`;
                        addMessage(confirmationMessage, 'bot');
                    } else {
                        throw new Error(response.message || 'Failed to schedule reminder');
                    }
                } catch (error) {
                    console.error('Error scheduling reminder:', error);
                    showMessage('Failed to schedule reminder. Please try again.', 'error');
                }
            }

            // Webhook Function to send data to n8n
            async function scheduleCallViaWebhook(payload) {
                try {
                    const response = await fetch(N8N_WEBHOOK_URL, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });
                    
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    
                    console.log('✅ Webhook payload sent successfully:', payload);
                    return { success: true, message: 'Reminder scheduled successfully!' };
                    
                } catch (error) {
                    console.error('Webhook error:', error);
                    return { success: false, message: error.message };
                }
            }

            function showTypingIndicator() {
                isTyping = true;
                updateSendButtonState();
                
                const existingIndicator = document.getElementById('typing-indicator');
                if (existingIndicator) return;

                const typingDiv = document.createElement('div');
                typingDiv.className = 'message bot typing-indicator';
                typingDiv.id = 'typing-indicator';

                typingDiv.innerHTML = `
                    <div class="message-avatar bot">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                            <path d="M2 17l10 5 10-5"/>
                            <path d="M2 12l10 5 10-5"/>
                        </svg>
                    </div>
                    <div class="message-bubble bot">
                        <div class="typing-dots">
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                            <div class="typing-dot"></div>
                        </div>
                    </div>
                `;
                chatMessages.appendChild(typingDiv);
                scrollToBottom();
            }

            function hideTypingIndicator() {
                isTyping = false;
                updateSendButtonState();

                const typingIndicator = document.getElementById('typing-indicator');
                if (typingIndicator) {
                    typingIndicator.remove();
                }
            }

            // Quick Actions
            function handleQuickAction(e) {
                const message = e.currentTarget.getAttribute('data-message');
                messageInput.value = message;
                messageInput.focus();
                updateSendButtonState();

                e.currentTarget.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    e.currentTarget.style.transform = 'scale(1)';
                }, 150);
            }

            // Utility Functions
            function scrollToBottom() {
                chatMessages.scrollTop = chatMessages.scrollHeight;
            }

            function focusMessageInput() {
                messageInput.focus();
            }

            function handleKeyboardNavigation(e) {
                if (e.key === 'Escape' && callModal.classList.contains('active')) {
                    closeCallModal();
                }
            }

            // Enhanced Message Display Function
            function showMessage(message, type) {
                const existingMessage = document.querySelector('.system-message');
                if (existingMessage) {
                    existingMessage.remove();
                }

                const messageElement = document.createElement('div');
                messageElement.className = `system-message system-message-${type}`;
                messageElement.textContent = message;
                messageElement.style.animation = 'slideDown 0.3s ease-out';

                document.body.appendChild(messageElement);

                setTimeout(() => {
                    messageElement.style.animation = 'slideUpOut 0.3s ease-in forwards';
                    setTimeout(() => {
                        if (messageElement.parentNode) {
                            messageElement.remove();
                        }
                    }, 300);
                }, 4000);
            }

            // Enhanced input interactions
            messageInput.addEventListener('focus', () => {
                if (messageInput && messageInput.parentElement) {
                    messageInput.parentElement.style.transform = 'scale(1.02)';
                    messageInput.parentElement.style.transition = 'transform 0.2s ease';
                }
            });

            messageInput.addEventListener('blur', () => {
                if (messageInput && messageInput.parentElement) {
                    messageInput.parentElement.style.transform = 'scale(1)';
                }
            });
    
    