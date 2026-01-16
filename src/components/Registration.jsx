
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import './Registration.css'; // Creating a separate CSS file for registration

const Registration = () => {
    const [username, setUsername] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!username.trim()) {
            setError("Username is required");
            setLoading(false);
            return;
        }

        try {
            // Check if user exists
            const { data: existingUser, error: fetchError } = await supabase
                .from('users')
                .select('*')
                .eq('username', username)
                .single();

            if (fetchError && fetchError.code !== 'PGRST116') {
                throw fetchError;
            }

            if (existingUser) {
                setError("Username already exists. Try another username.");
                setLoading(false);
                return;
            }

            // Create new user
            const token = crypto.randomUUID(); // Simple token generation
            const newUser = {
                username: username,
                token: token,
                device_details: { userAgent: navigator.userAgent },
                coins: 100
            };

            const { error: insertError } = await supabase
                .from('users')
                .insert([newUser]);

            if (insertError) throw insertError;

            // Set cookie
            const d = new Date();
            d.setTime(d.getTime() + (365 * 24 * 60 * 60 * 1000)); // 365 days
            let expires = "expires=" + d.toUTCString();
            document.cookie = "token=" + token + ";" + expires + ";path=/";

            navigate('/game');

        } catch (err) {
            console.error("Registration error:", err);
            setError("An error occurred during registration. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="registration-container">
            <div className="registration-box">
                <h1>Lucky Spin</h1>
                <p>Register to start winning!</p>
                <form onSubmit={handleRegister}>
                    <div className="input-group">
                        <input
                            type="text"
                            placeholder="Enter Username or Mobile"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                    {error && <div className="error-message">{error}</div>}
                    <button type="submit" className="start-btn" disabled={loading}>
                        {loading ? 'Processing...' : 'Start Playing'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Registration;
