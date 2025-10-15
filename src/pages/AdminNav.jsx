import React from "react";
import { useNavigate } from "react-router-dom"; 

const AdminNav = ()=>{
    const navigate = useNavigate();
     const handleLogout = () => {
    localStorage.removeItem("token"); 
    navigate("/login"); 
  };

    return(
        <div  style={{
            
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                height: '3rem',
                fontWeight: 700,
                backgroundColor: '#d4af37',
                padding: '0 1rem',
                color: '#2d3748'
            }}>
            <p style={{fontSize: '21px',}}>Welcome to Hotel Reservations MS</p>
            <button onClick={handleLogout} style={{
                backgroundColor: 'red',
                color: 'white',
                fontWeight: 700,
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer'
                }}>Log out</button>
        </div>
    );
}
export default AdminNav;