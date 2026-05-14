import axios from 'axios'
import { Capacitor } from '@capacitor/core'

// point to the emulator's loopback address, not localhost
const isAndroid = Capacitor.getPlatform() === 'android'
const baseURL = isAndroid ? 'http://10.0.2.2:8080' : 'http://localhost:8080'

const axiosInstance = axios.create({
  baseURL,
})

export default axiosInstance
