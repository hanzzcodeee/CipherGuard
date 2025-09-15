// Fungsi untuk enkripsi sederhana (menggunakan Base64 encoding dengan password)
function encryptMessage(message, password) {
    if (!message || !password) {
        throw new Error("Pesan dan password harus diisi");
    }
    
    // Gabungkan pesan dengan password untuk membuat teks unik
    const combinedText = password + "|" + message;
    
    // Encode ke Base64
    const encoded = btoa(unescape(encodeURIComponent(combinedText)));
    
    return encoded;
}

// Fungsi untuk dekripsi
function decryptMessage(encryptedMessage, password) {
    if (!encryptedMessage || !password) {
        throw new Error("Pesan terenkripsi dan password harus diisi");
    }
    
    try {
        // Decode dari Base64
        const decoded = decodeURIComponent(escape(atob(encryptedMessage)));
        
        // Pisahkan password dari pesan asli
        const parts = decoded.split("|");
        
        if (parts.length < 2 || parts[0] !== password) {
            throw new Error("Password salah atau data korup");
        }
        
        // Gabungkan kembali bagian-bagian pesan (jika ada karakter | dalam pesan)
        const originalMessage = parts.slice(1).join("|");
        
        return originalMessage;
    } catch (error) {
        throw new Error("Gagal mendekripsi. Pastikan password benar dan data valid.");
    }
}

// Fungsi untuk menampilkan notifikasi
function showNotification(message, isError = false) {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notification-text');
    
    notificationText.textContent = message;
    
    if (isError) {
        notification.style.background = 'linear-gradient(90deg, #c0392b, #e74c3c)';
    } else {
        notification.style.background = 'linear-gradient(90deg, #2c3e50, #4a5568)';
    }
    
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Fungsi untuk menampilkan loading
function showLoading(show = true) {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (show) {
        loadingOverlay.style.display = 'flex';
    } else {
        loadingOverlay.style.display = 'none';
    }
}

// Fungsi untuk menampilkan loading pada tombol
function showButtonLoading(button, show = true) {
    const btnText = button.querySelector('.btn-text');
    const loadingSpinner = button.querySelector('.loading-spinner');
    
    if (show) {
        btnText.style.display = 'none';
        loadingSpinner.style.display = 'flex';
        button.disabled = true;
    } else {
        btnText.style.display = 'block';
        loadingSpinner.style.display = 'none';
        button.disabled = false;
    }
}

// Fungsi untuk menyalin teks ke clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Teks berhasil disalin!');
    }).catch(err => {
        showNotification('Gagal menyalin teks', true);
        console.error('Error copying text: ', err);
    });
}

// Simulasi proses yang membutuhkan waktu
function simulateProcessing() {
    return new Promise(resolve => {
        setTimeout(() => {
            resolve();
        }, 1000 + Math.random() * 1000); // Random antara 1-2 detik
    });
}

// Inisialisasi ketika DOM sudah dimuat
document.addEventListener('DOMContentLoaded', function() {
    // Tab functionality
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Update active tab button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Show target tab pane
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(`${targetTab}-tab`).classList.add('active');
        });
    });
    
    // Enkripsi button handler
    const encryptBtn = document.getElementById('encrypt-btn');
    encryptBtn.addEventListener('click', async () => {
        const message = document.getElementById('original-message').value;
        const password = document.getElementById('encrypt-password').value;
        
        if (!message || !password) {
            showNotification('Pesan dan password harus diisi', true);
            return;
        }
        
        try {
            showButtonLoading(encryptBtn, true);
            showLoading(true);
            
            // Simulasi proses loading
            await simulateProcessing();
            
            const encrypted = encryptMessage(message, password);
            document.getElementById('encrypted-message').value = encrypted;
            showNotification('Pesan berhasil dienkripsi!');
        } catch (error) {
            showNotification(error.message, true);
        } finally {
            showButtonLoading(encryptBtn, false);
            showLoading(false);
        }
    });
    
    // Dekripsi button handler
    const decryptBtn = document.getElementById('decrypt-btn');
    decryptBtn.addEventListener('click', async () => {
        const encryptedMessage = document.getElementById('encrypted-input').value;
        const password = document.getElementById('decrypt-password').value;
        
        if (!encryptedMessage || !password) {
            showNotification('Pesan terenkripsi dan password harus diisi', true);
            return;
        }
        
        try {
            showButtonLoading(decryptBtn, true);
            showLoading(true);
            
            // Simulasi proses loading
            await simulateProcessing();
            
            const decrypted = decryptMessage(encryptedMessage, password);
            document.getElementById('decrypted-message').value = decrypted;
            showNotification('Pesan berhasil didekripsi!');
        } catch (error) {
            showNotification(error.message, true);
        } finally {
            showButtonLoading(decryptBtn, false);
            showLoading(false);
        }
    });
    
    // Copy buttons handlers
    document.getElementById('copy-encrypted').addEventListener('click', () => {
        const text = document.getElementById('encrypted-message').value;
        if (text) {
            copyToClipboard(text);
        } else {
            showNotification('Tidak ada teks untuk disalin', true);
        }
    });
    
    document.getElementById('copy-decrypted').addEventListener('click', () => {
        const text = document.getElementById('decrypted-message').value;
        if (text) {
            copyToClipboard(text);
        } else {
            showNotification('Tidak ada teks untuk disalin', true);
        }
    });
    
    // Enter key support untuk form
    document.getElementById('encrypt-password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            encryptBtn.click();
        }
    });
    
    document.getElementById('decrypt-password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            decryptBtn.click();
        }
    });
});