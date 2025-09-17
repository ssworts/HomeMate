import React from "react";

export default function SubmitButton({children, form}) {
 return (
    <button type="submit" form={form}>{children}</button>
 )
}