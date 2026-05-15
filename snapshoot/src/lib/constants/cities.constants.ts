export interface City {
  name: string
  label: string
  lat: number
  lng: number
}

export const FRENCH_CITIES: City[] = [
  { name: 'Paris', label: 'Paris, France', lat: 48.8566, lng: 2.3522 },
  { name: 'Lyon', label: 'Lyon, France', lat: 45.764, lng: 4.8357 },
  { name: 'Marseille', label: 'Marseille, France', lat: 43.2965, lng: 5.3698 },
  { name: 'Toulouse', label: 'Toulouse, France', lat: 43.6047, lng: 1.4442 },
  { name: 'Nice', label: 'Nice, France', lat: 43.7102, lng: 7.262 },
  { name: 'Nantes', label: 'Nantes, France', lat: 47.2184, lng: -1.5536 },
  { name: 'Strasbourg', label: 'Strasbourg, France', lat: 48.5734, lng: 7.7521 },
  { name: 'Montpellier', label: 'Montpellier, France', lat: 43.6108, lng: 3.8767 },
  { name: 'Bordeaux', label: 'Bordeaux, France', lat: 44.8378, lng: -0.5792 },
  { name: 'Lille', label: 'Lille, France', lat: 50.6292, lng: 3.0573 },
  { name: 'Rennes', label: 'Rennes, France', lat: 48.1173, lng: -1.6778 },
  { name: 'Reims', label: 'Reims, France', lat: 49.2583, lng: 4.0317 },
]

export const NEARBY_RADIUS_KM = 30
