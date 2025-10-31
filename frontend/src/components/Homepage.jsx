
import { useEffect, useState } from "react";
import Navbar from "./Navbar";
import React from 'react'; 

import axios from 'axios';
import {  useNavigate } from "react-router-dom";

function Homepage() {
    const [data, setData] = useState("");
    
    const navigate = useNavigate();


    const handelPlanningEvent=(e)=>{
        navigate("/trip-planner")
    }

    return (
        <div className="text-center p-4">
            <Navbar />
            <p>Template by Abhijeet Shinde.</p>
            <p>This is basic setup for MERN project with microservices like authentication and WebSocket.</p>
            <p>version v1.0.7</p>
            
        </div>
    );
}

export default Homepage;