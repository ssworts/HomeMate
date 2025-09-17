import React from "react";

export default function LoginForm() {
    return (
        <form>
            <label for="email">Email:</label><br/>
            <input type="email" id="email" name="email" placeholder="ex@example.com" required/><br/>
            <label for="pw">Password:</label><br/>
            <input type="password" id="pw" name="pw" required/><br/>
            <input type="submit" value="Log In"/>
        </form>
    )
}