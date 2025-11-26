import React, { useState, useEffect } from 'react'
import { supabase } from './lib/supabase'

function App() {
  const [bookings, setBookings] = useState([])
  const [user, setUser] = useState(null)
  const [authError, setAuthError] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formData, setFormData] = useState({
    client_name: '',
    client_email: '',
    session_type: 'Portrait',
    session_date: '',
    session_duration: 1,
    location: '',
    special_requests: ''
  })

  // Check authentication state
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  // Fetch bookings
  const fetchBookings = async () => {
    const { data, error } = await supabase
      .from('photography_sessions')
      .select('*')
      .order('session_date', { ascending: true })
    
    if (error) console.log('Error fetching bookings:', error)
    else setBookings(data)
  }

  // Auto-fetch bookings when user logs in
  useEffect(() => {
    if (user) {
      fetchBookings()
    }
  }, [user])

  // Create new booking
  const createBooking = async (e) => {
    e.preventDefault()
    
    const { data, error } = await supabase
      .from('photography_sessions')
      .insert([{ 
        ...formData,
        user_id: user?.id,
        status: 'pending'
      }])
      .select()

    if (error) {
      console.log('Error creating booking:', error)
      alert('Error creating booking: ' + error.message)
    } else {
      setBookings([...bookings, data[0]])
      setFormData({
        client_name: '',
        client_email: '',
        session_type: 'Portrait',
        session_date: '',
        session_duration: 1,
        location: '',
        special_requests: ''
      })
      alert('Booking request submitted successfully!')
    }
  }

  // Update booking status
  const updateBookingStatus = async (bookingId, newStatus) => {
    const { error } = await supabase
      .from('photography_sessions')
      .update({ status: newStatus })
      .eq('id', bookingId)

    if (error) {
      console.log('Error updating booking:', error)
      alert('Error updating booking: ' + error.message)
    } else {
      fetchBookings() // Refresh the list
    }
  }

  // Delete booking
  const deleteBooking = async (bookingId) => {
    const { error } = await supabase
      .from('photography_sessions')
      .delete()
      .eq('id', bookingId)

    if (error) {
      console.log('Error deleting booking:', error)
      alert('Error deleting booking: ' + error.message)
    } else {
      setBookings(bookings.filter(booking => booking.id !== bookingId))
    }
  }

  // Authentication functions
  const handleSignUp = async () => {
    if (!email || !password) {
      setAuthError('Please enter email and password')
      return
    }
    
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })
    if (error) {
      setAuthError(error.message)
    } else {
      setAuthError('Check your email for verification!')
    }
  }

  const handleSignIn = async () => {
    if (!email || !password) {
      setAuthError('Please enter email and password')
      return
    }
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) {
      setAuthError(error.message)
    } else {
      setAuthError('')
      setEmail('')
      setPassword('')
    }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.log('Error signing out:', error)
    }
  }

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ color: '#333', borderBottom: '2px solid #333', paddingBottom: '10px' }}>📸 Photography Booking System</h1>
      
      {user ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '5px' }}>
            <p style={{ margin: 0 }}>Welcome, <strong>{user.email}</strong>!</p>
            <button 
              onClick={signOut}
              style={{
                padding: '8px 16px',
                backgroundColor: '#ff4444',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Sign Out
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
            {/* Booking Form */}
            <div>
              <h2 style={{ color: '#333' }}>Book a Photography Session</h2>
              <form onSubmit={createBooking} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input
                  type="text"
                  placeholder="Client Name"
                  value={formData.client_name}
                  onChange={(e) => setFormData({...formData, client_name: e.target.value})}
                  required
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <input
                  type="email"
                  placeholder="Client Email"
                  value={formData.client_email}
                  onChange={(e) => setFormData({...formData, client_email: e.target.value})}
                  required
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <select
                  value={formData.session_type}
                  onChange={(e) => setFormData({...formData, session_type: e.target.value})}
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                >
                  <option value="Portrait">Portrait</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Event">Event</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Family">Family</option>
                </select>
                <input
                  type="datetime-local"
                  value={formData.session_date}
                  onChange={(e) => setFormData({...formData, session_date: e.target.value})}
                  required
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <input
                  type="number"
                  placeholder="Duration (hours)"
                  value={formData.session_duration}
                  onChange={(e) => setFormData({...formData, session_duration: parseInt(e.target.value)})}
                  min="1"
                  max="8"
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <input
                  type="text"
                  placeholder="Location"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  required
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
                />
                <textarea
                  placeholder="Special Requests"
                  value={formData.special_requests}
                  onChange={(e) => setFormData({...formData, special_requests: e.target.value})}
                  rows="3"
                  style={{ padding: '10px', border: '1px solid #ddd', borderRadius: '4px', resize: 'vertical' }}
                />
                <button 
                  type="submit"
                  style={{
                    padding: '12px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '16px'
                  }}
                >
                  Book Session
                </button>
              </form>
            </div>

            {/* Bookings List */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ color: '#333' }}>Booking Requests</h2>
                <button 
                  onClick={fetchBookings}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Refresh Bookings
                </button>
              </div>
              
              <div style={{ marginTop: '20px' }}>
                {bookings.length === 0 ? (
                  <p>No bookings found. Create your first booking!</p>
                ) : (
                  bookings.map(booking => (
                    <div key={booking.id} style={{ 
                      border: '1px solid #ddd', 
                      padding: '15px', 
                      marginBottom: '10px',
                      borderRadius: '5px',
                      backgroundColor: '#f9f9f9'
                    }}>
                      <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{booking.session_type} Session</h3>
                      <p><strong>Client:</strong> {booking.client_name}</p>
                      <p><strong>Email:</strong> {booking.client_email}</p>
                      <p><strong>Date:</strong> {new Date(booking.session_date).toLocaleString()}</p>
                      <p><strong>Duration:</strong> {booking.session_duration} hours</p>
                      <p><strong>Location:</strong> {booking.location}</p>
                      {booking.special_requests && (
                        <p><strong>Special Requests:</strong> {booking.special_requests}</p>
                      )}
                      <p><strong>Status:</strong> 
                        <span style={{ 
                          color: booking.status === 'confirmed' ? 'green' : 
                                 booking.status === 'pending' ? 'orange' : 'gray',
                          marginLeft: '10px',
                          fontWeight: 'bold'
                        }}>
                          {booking.status?.toUpperCase()}
                        </span>
                      </p>
                      
                      <div style={{ marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button 
                          onClick={() => updateBookingStatus(booking.id, 'confirmed')}
                          disabled={booking.status === 'confirmed'}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: booking.status === 'confirmed' ? '#ccc' : '#28a745',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: booking.status === 'confirmed' ? 'not-allowed' : 'pointer'
                          }}
                        >
                          Confirm
                        </button>
                        <button 
                          onClick={() => updateBookingStatus(booking.id, 'completed')}
                          disabled={booking.status === 'completed'}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: booking.status === 'completed' ? '#ccc' : '#17a2b8',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: booking.status === 'completed' ? 'not-allowed' : 'pointer'
                          }}
                        >
                          Complete
                        </button>
                        <button 
                          onClick={() => deleteBooking(booking.id)}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            borderRadius: '3px',
                            cursor: 'pointer'
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <h2 style={{ color: '#333' }}>Welcome to Photography Booking</h2>
          <p>Please sign in to manage bookings</p>
          
          <div style={{ maxWidth: '300px', margin: '20px auto' }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', marginBottom: '10px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', marginBottom: '10px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px' }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                onClick={handleSignUp}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Sign Up
              </button>
              <button 
                onClick={handleSignIn}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Sign In
              </button>
            </div>
            {authError && (
              <div style={{ color: 'red', marginTop: '10px', padding: '10px', backgroundColor: '#ffe6e6', borderRadius: '4px' }}>
                {authError}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App