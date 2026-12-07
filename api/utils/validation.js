const isValidText = (value, maxLength) =>
  typeof value === "string" &&
  value.trim() !== "" &&
  value.trim().length <= maxLength;

module.exports = { isValidText };
