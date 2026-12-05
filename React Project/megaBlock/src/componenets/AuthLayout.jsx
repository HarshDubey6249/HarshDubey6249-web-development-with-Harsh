
// Import useEffect and useState hooks from React
import { useEffect, useState } from "react";

// Import React
import React from "react";

// useSelector is used to access Redux store data
import { useSelector } from "react-redux";

// useNavigate is used for navigation between pages
import { useNavigate } from "react-router-dom";


export default function Protected({ children, authentication = true }) {

    // useNavigate gives us a function to redirect users
    const navigate = useNavigate();

    // Loader is initially true.
    // This means the loading screen will be displayed initially.
    const [loader, setLoader] = useState(true);

    // Get the authentication status from Redux store.
    // Example: true = logged in, false = logged out
    const authStatus = useSelector((state) => state.auth.status);


    // useEffect runs when any dependency changes
    useEffect(() => {

        // CONDITION 1:
        // If authentication is true, the user must be logged in.
        // If authStatus is not true, redirect to login page.

        if (authentication && authStatus !== authentication) {

            navigate("/login");

        }

        // CONDITION 2:
        // If authentication is false, the user must be logged out.
        // If authStatus is not false, redirect to home page.
        // This prevents logged-in users from accessing login/signup pages.

        else if (!authentication && authStatus !== authentication) {

            navigate("/");

        }

        // After checking authentication, stop the loader.
        setLoader(false);

    }, [authStatus, navigate, authentication]);


    // If loader is true, show Loading...
    // Otherwise, render the requested child component.
    return loader ? <h1>Loading...</h1> : <>{children}</>;

}
