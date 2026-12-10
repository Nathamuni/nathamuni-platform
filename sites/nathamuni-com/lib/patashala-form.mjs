// Shared by the form and the worker.
export const ROLES = ['Vadhyar (teacher)', 'Trustee', 'Manager / Administrator', 'Parent / Volunteer', 'Other']

export const COUNTRIES = [['91', 'IN +91'], ['1', 'US +1'], ['44', 'UK +44'], ['971', 'UAE +971'], ['65', 'SG +65'], ['60', 'MY +60'], ['61', 'AU +61'], ['94', 'LK +94'], ['966', 'SA +966'], ['974', 'QA +974']]

/** OpenStreetMap reverse-geocode result -> the three address boxes ('' when unknown). */
export function placeFromGeocode(data) {
  const a = data?.address ?? {}
  return {
    pincode: /^\d{6}$/.test(a.postcode ?? '') ? a.postcode : '',
    address: [a.house_number, a.road, a.neighbourhood, a.suburb].filter(Boolean).join(', '),
    town: a.city || a.town || a.village || a.suburb || a.hamlet || '',
    district: String(a.state_district || a.county || '').replace(/\s+district$/i, ''),
  }
}

/** India Post lookup (api.postalpincode.in) result -> town and district, or null. */
export function placeFromPincode(data) {
  const office = data?.[0]?.PostOffice?.[0]
  if (!office) return null
  return { town: office.Block && office.Block !== 'NA' ? office.Block : office.Name, district: office.District }
}

/** Suggestions only: any other district can be typed. */
export const DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore', 'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi',
  'Kancheepuram', 'Kanniyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai', 'Nagapattinam', 'Namakkal',
  'Nilgiris', 'Perambalur', 'Pudukkottai', 'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi', 'Thanjavur',
  'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli', 'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai',
  'Tiruvarur', 'Vellore', 'Viluppuram', 'Virudhunagar', 'Puducherry', 'Bengaluru', 'Mysuru', 'Hyderabad', 'Tirupati',
  'Palakkad', 'Thrissur',
]
