import axios from 'axios'
import { Capacitor } from '@capacitor/core'

const isAndroid = Capacitor.getPlatform() === 'android'
// Émulateur Android Studio : http://10.0.2.2:8080
// Téléphone physique (même réseau WiFi) : http://<IP_MACHINE>:8080
const baseURL = isAndroid ? 'http://192.168.0.2:8080' : 'http://localhost:8080'

const axiosInstance = axios.create({
  baseURL,
})

export default axiosInstance
