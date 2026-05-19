import axios from 'axios'
import { Capacitor } from '@capacitor/core'

const DEVICE_IP = import.meta.env.VITE_DEVICE_IP || '192.168.0.2'
const isAndroid = Capacitor.getPlatform() === 'android'

// Émulateur Android Studio : http://10.0.2.2:8080
// Téléphone physique (même réseau WiFi) : http://<IP_MACHINE>:8080
export const API_BASE_URL = isAndroid
  ? `http://${DEVICE_IP}:8080`
  : 'http://localhost:8080'

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
})

export default axiosInstance
