function Button({ text, onClick, type = "button", disabled = false }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 disabled:cursor-not-allowed text-white py-3 rounded-lg font-semibold transition"
    >
      {text}
    </button>
  );
}

export default Button;
