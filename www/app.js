const localVideo = document.getElementById('localVideo');
const remoteVideo = document.getElementById('remoteVideo');
const statusText = document.getElementById('status');
const messagesEl = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');

const startCallBtn = document.getElementById('startCallBtn');
const hangupBtn = document.getElementById('hangupBtn');
const toggleMicBtn = document.getElementById('toggleMicBtn');
const toggleCamBtn = document.getElementById('toggleCamBtn');
const settingsBtn = document.getElementById('settingsBtn');
const sendMsgBtn = document.getElementById('sendMsgBtn');

let localStream = null;
let micEnabled = true;
let camEnabled = true;

function setStatus(text) {
  if (statusText) {
    statusText.textContent = text;
  }
}

function addMessage(text, sender = 'You') {
  if (!messagesEl) return;
  const item = document.createElement('div');
  item.className = 'message';
  item.textContent = `${sender}: ${text}`;
  messagesEl.appendChild(item);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function stopStream() {
  if (localStream) {
    localStream.getTracks().forEach((track) => track.stop());
    localStream = null;
  }
  if (localVideo) {
    localVideo.srcObject = null;
  }
  if (remoteVideo) {
    remoteVideo.srcObject = null;
  }
}

async function startCall() {
  try {
    setStatus('Requesting camera & mic...');
    localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    if (localVideo) {
      localVideo.srcObject = localStream;
    }

    micEnabled = true;
    camEnabled = true;
    setStatus('Connected (Local Preview)');
    addMessage('Call started', 'System');
  } catch (err) {
    const msg = err && err.message ? err.message : 'Permission denied';
    setStatus(`Error: ${msg}`);
    addMessage(`Media error: ${msg}`, 'System');
  }
}

function hangupCall() {
  stopStream();
  setStatus('Call ended');
  addMessage('Call ended', 'System');
}

function toggleMic() {
  if (!localStream) return;
  micEnabled = !micEnabled;
  localStream.getAudioTracks().forEach((track) => {
    track.enabled = micEnabled;
  });
  if (toggleMicBtn) {
    toggleMicBtn.textContent = micEnabled ? 'Mute Mic' : 'Unmute Mic';
  }
}

function toggleCam() {
  if (!localStream) return;
  camEnabled = !camEnabled;
  localStream.getVideoTracks().forEach((track) => {
    track.enabled = camEnabled;
  });
  if (toggleCamBtn) {
    toggleCamBtn.textContent = camEnabled ? 'Camera Off' : 'Camera On';
  }
}

function openNativeSettings() {
  if (window.AndroidBridge && typeof window.AndroidBridge.openAppSettings === 'function') {
    window.AndroidBridge.openAppSettings();
  } else {
    addMessage('Native bridge not available in browser', 'System');
  }
}

function sendMessage() {
  if (!messageInput) return;
  const text = messageInput.value.trim();
  if (!text) return;
  addMessage(text, 'You');
  messageInput.value = '';
}

if (startCallBtn) startCallBtn.addEventListener('click', startCall);
if (hangupBtn) hangupBtn.addEventListener('click', hangupCall);
if (toggleMicBtn) toggleMicBtn.addEventListener('click', toggleMic);
if (toggleCamBtn) toggleCamBtn.addEventListener('click', toggleCam);
if (settingsBtn) settingsBtn.addEventListener('click', openNativeSettings);
if (sendMsgBtn) sendMsgBtn.addEventListener('click', sendMessage);

if (messageInput) {
  messageInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      sendMessage();
    }
  });
}
