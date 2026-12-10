export function PhoneField({ label, name, codeName, countries, required }: {
  label: string
  name: string
  codeName: string
  countries: string[][]
  required?: boolean
}) {
  return (
    <div className="pt-phone">
      <label htmlFor={`pt-${name}`}>{label}</label>
      <div>
        <select className="pt-input" name={codeName} defaultValue="91" aria-label={`${label}: country code`}>
          {countries.map(([code, text]) => <option key={code} value={code}>{text}</option>)}
        </select>
        <input id={`pt-${name}`} className="pt-input" name={name} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" maxLength={16} required={required} />
      </div>
    </div>
  )
}
