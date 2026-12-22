// Portrait dessiné à partir du nom : pas de photo de personnes réelles dans la démonstration.
const C = [["#8cd0ef", "#d380c8"], ["#d851c6", "#ffd1f3"], ["#06A1C4", "#c8efff"], ["#f7a8d8", "#3ab3eb"], ["#b9a3ff", "#ffe3f7"], ["#3ab3eb", "#ffd1f3"], ["#ff7ac6", "#e6f7ff"], ["#8cd0ef", "#fff"]];
export default function Avatar({ user, className }) {
    const n = [...String(user.username)].reduce((a, c) => a + c.charCodeAt(0), 0), [a, b] = C[n % C.length];
    return (
        <svg className={className} viewBox="0 0 40 40" role="img" aria-label={user.username}>
            <rect width="40" height="40" fill={a} />
            <circle cx={12 + (n % 5) * 4} cy={9 + (n % 3) * 3} r="15" fill={b} opacity=".55" />
            <text x="20" y="27" textAnchor="middle" fontFamily="Kalam" fontWeight="700" fontSize="19" fill="#fff" stroke="#28505f" strokeWidth=".5">{user.username[0].toUpperCase()}</text>
        </svg>
    );
}
