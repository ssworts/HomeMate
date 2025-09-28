import React from "react";

const InputField = ({ label, type="text", placeholder }) => {
  return (
    <div className="input-group">
      <label>{label}</label>
      <input type={type} placeholder={placeholder} />
    </div>
  );
};

export default InputField;