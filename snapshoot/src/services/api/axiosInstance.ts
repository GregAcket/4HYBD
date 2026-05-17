import axios from 'axios'
import { Capacitor } from '@capacitor/core'

const DEVICE_IP = import.meta.env.VITE_DEVICE_IP || '192.168.0.2'

const platform = Capacitor.getPlatform()
// Web (navigateur + Web Native QR) : requêtes relatives → proxy Vite (voir vite.config.ts)
// Android natif : IP de la machine de dev sur le LAN
const baseURL = platform === 'android' ? `http://${DEVICE_IP}:8080` : ''

const axiosInstance = axios.create({
  baseURL,
})

export default axiosInstance
