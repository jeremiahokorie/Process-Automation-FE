const ProfileAvatar = ({ size = 200, className = "" }) => {
  return (
    <div
      className={`inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 200 200"
        width="100%"
        height="100%"
      >
        {/* Background circle */}
        <circle cx="100" cy="100" r="100" fill="#1E324A" />

        {/* Head */}
        <circle cx="100" cy="85" r="40" fill="#ecf0f1" />

        {/* Body */}
        <path
          d="M100 130 L100 200 L60 200 L60 150 Q80 140 100 130"
          fill="#ecf0f1"
        />
        <path
          d="M100 130 L100 200 L140 200 L140 150 Q120 140 100 130"
          fill="#ecf0f1"
        />

        {/* Details */}
        <circle cx="85" cy="75" r="5" fill="#2c3e50" />
        <circle cx="115" cy="75" r="5" fill="#2c3e50" />
        <path
          d="M80 100 Q100 115 120 100"
          fill="none"
          stroke="#2c3e50"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export default ProfileAvatar;
