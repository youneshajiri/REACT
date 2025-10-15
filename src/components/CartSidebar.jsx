import { useEffect, useState } from "react"
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js"
import "bootstrap-icons/font/bootstrap-icons.css"
import axios from "axios" 

const CartSidebar = ({ isOpen, cartItems, toggleCart, removeFromCart }) => {
  const [total, setTotal] = useState(0)
  const [showPayPal, setShowPayPal] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dateStart: "",
    dateEnd: "",
    adults: "",
    children: "",
  })
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [reservationSuccess, setReservationSuccess] = useState(false)
  const [reservationError, setReservationError] = useState('')
  const [currentReservation, setCurrentReservation] = useState(null)

  useEffect(() => {
  const totalPrice = cartItems.reduce((acc, item) => {
    let numeric = 0;

    if (typeof item.price === 'string') {
      
      numeric = parseInt(item.price.replace(/[^\d]/g, ""), 10);
    } else if (typeof item.price === 'number') {
      numeric = item.price;
    }

    return acc + numeric;
  }, 0);

  setTotal(totalPrice);
}, [cartItems]);

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems))
  }, [cartItems])

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleConfirm = async () => {
    const { name, email, phone, dateStart, dateEnd, adults, children } = formData
    if (!name || !email || !phone || !dateStart || !dateEnd || !adults || !children) {
      alert("Merci de remplir tous les champs.")
      return
    }


    const start = new Date(dateStart)
    const end = new Date(dateEnd)
    if (end <= start) {
      alert("La date de départ doit être après la date d'arrivée.")
      return
    }

    try {
      setIsSubmitting(true)
      setReservationError('')
      

      if (cartItems.length > 0) {
        const item = cartItems[0]
        const roomId = item.id
        const price = typeof item.price === 'string'
  ? parseInt(item.price.replace(/[^\d]/g, ''), 10)
  : item.price;

        
       const reservationData = {
  room_id: roomId,
  guest_name: name,
  guest_email: email,
  guest_phone: phone,
  check_in: dateStart,
  check_out: dateEnd,
  adults: parseInt(adults),
  children: parseInt(children),
    total_price: typeof price === "string" 
    ? parseFloat(price.replace(/[^\d.]/g, '')) 
    : parseFloat(price), 
  special_requests: '',
  payment_method: 'cash',
  payment_id: 'N/A',
};
        

        const token = localStorage.getItem('token');
    const response = await axios.post('http://localhost:8000/api/reservations', reservationData, {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });
        setCurrentReservation(response.data.reservation)
        setIsSubmitting(false)
        setShowPayPal(true)
      }
    } catch (error) {
      console.error('Reservation error:', error)
      setReservationError(error.response?.data?.message || 'Erreur lors de la création de la réservation')
      setIsSubmitting(false)
    }
  }

  const handlePaymentSuccess = async (paymentDetails) => {
    try {
      setIsSubmitting(true)
      
      if (currentReservation) {

        await axios.post(`http://localhost:8000/api/reservations/${currentReservation.id}/confirm`, {
          payment_method: 'paypal',
          payment_id: paymentDetails.id || paymentDetails.orderID
        })
        
        setReservationSuccess(true)
        
       
        removeAllFromCart()
        
        
        setTimeout(() => {
          toggleCart()
          
          setShowPayPal(false)
          setCurrentReservation(null)
          setFormData({
            name: "",
            email: "",
            phone: "",
            dateStart: "",
            dateEnd: "",
            adults: "",
            children: "",
          })
          setReservationSuccess(false)
        }, 3000)
      }
    } catch (error) {
      console.error('Payment confirmation error:', error)
      setReservationError(error.response?.data?.message || 'Erreur lors de la confirmation du paiement')
    } finally {
      setIsSubmitting(false)
    }
  }

  
  const removeAllFromCart = () => {
    localStorage.removeItem('cartItems')
    
    if (typeof removeFromCart === 'function') {
      
      removeFromCart(null, true);
    } else {
      
      console.warn('removeAllFromCart function not properly implemented');
    }
  }

  
  const convertToUSD = (amountInDHS) => {
    const exchangeRate = 0.1 
    return (amountInDHS * exchangeRate).toFixed(2)
  }

  return (
    <div
      className={`position-fixed top-0 start-0`}
      style={{
        width: "100vw",
        height: "100vh",
        zIndex: 1050,
        transform: isOpen ? "translateX(0)" : "translateX(100%)",
        transition: "transform 0.3s ease-in-out",
        overflowY: "auto",
        background: "linear-gradient(to right, #f8f9fa, #e9ecef)",
        backgroundImage:
          "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="position-absolute w-100 h-100" style={{ backgroundColor: "rgba(255, 255, 255, 0.92)" }}></div>

      <div className="container py-4 position-relative">
        <div className="row">
          <div className="col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h2 className="fw-bold" style={{ color: "#0c3b5e", fontFamily: "Playfair Display, serif" }}>
                <i className="bi bi-bag-check me-2"></i>Votre Réservation
              </h2>
              <button
                className="btn"
                onClick={toggleCart}
                style={{
                  backgroundColor: "#d4af37",
                  color: "white",
                  borderRadius: "30px",
                  padding: "10px 20px",
                }}
              >
                <i className="bi bi-x-lg me-2"></i>Fermer
              </button>
            </div>
            <div
              className="mb-4"
              style={{ height: "1px", background: "linear-gradient(to right, transparent, #d4af37, transparent)" }}
            ></div>
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div
            className="text-center py-5"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.7)", borderRadius: "10px" }}
          >
            <i className="bi bi-cart-x" style={{ fontSize: "4rem", color: "#0c3b5e" }}></i>
            <h3 className="mt-3" style={{ color: "#0c3b5e", fontFamily: "Playfair Display, serif" }}>
              Aucune chambre sélectionnée
            </h3>
            <p className="text-muted">Découvrez nos chambres luxueuses et ajoutez-les à votre réservation.</p>
            <button
              className="btn mt-3"
              onClick={toggleCart}
              style={{
                backgroundColor: "#d4af37",
                color: "white",
                borderRadius: "30px",
                padding: "10px 25px",
              }}
            >
              Explorer nos chambres
            </button>
          </div>
        ) : (
          <div className="row">
            <div className="col-lg-8">
              <div className="card mb-4 shadow-sm border-0" style={{ borderRadius: "15px", overflow: "hidden" }}>
                <div
                  className="card-header"
                  style={{ backgroundColor: "#0c3b5e", color: "white", borderBottom: "none" }}
                >
                  <h4 className="mb-0" style={{ fontFamily: "Playfair Display, serif" }}>
                    <i className="bi bi-house-door me-2"></i>
                    Chambres Sélectionnées ({cartItems.length})
                  </h4>
                </div>
                <div className="card-body" style={{ backgroundColor: "rgba(255, 255, 255, 0.9)" }}>
                  {cartItems.map((item, index) => (
                    <div key={item.id || index} className="mb-4">
                      <div className="row align-items-center">
                        <div className="col-md-4 mb-3 mb-md-0">
                          <div
                            style={{
                              borderRadius: "10px",
                              overflow: "hidden",
                              boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                              position: "relative",
                            }}
                          >
                            <img
                              src={item.image || "/placeholder.svg"}
                              alt={item.title}
                              className="img-fluid"
                              style={{
                                height: "180px",
                                width: "100%",
                                objectFit: "cover",
                              }}
                            />
                            <div
                              style={{
                                position: "absolute",
                                bottom: "0",
                                right: "0",
                                backgroundColor: "#d4af37",
                                color: "white",
                                padding: "5px 10px",
                                borderTopLeftRadius: "10px",
                              }}
                            >
                              {item.price}
                            </div>
                          </div>
                        </div>
                        <div className="col-md-7">
                          <h5
                            style={{
                              color: "#0c3b5e",
                              fontFamily: "Playfair Display, serif",
                              fontSize: "1.4rem",
                            }}
                          >
                            {item.title}
                          </h5>
                          <div
                            className="mb-2"
                            style={{ height: "1px", background: "linear-gradient(to right, #d4af37, transparent)" }}
                          ></div>
                          <div className="d-flex flex-wrap mb-2">
                            <span
                              className="badge me-2 mb-1"
                              style={{ backgroundColor: "#e9f0f6", color: "#0c3b5e", padding: "8px 12px" }}
                            >
                              <i className="bi bi-people me-1"></i> 2 Adultes
                            </span>
                            <span
                              className="badge me-2 mb-1"
                              style={{ backgroundColor: "#e9f0f6", color: "#0c3b5e", padding: "8px 12px" }}
                            >
                              <i className="bi bi-wifi me-1"></i> Wi-Fi Gratuit
                            </span>
                            <span
                              className="badge me-2 mb-1"
                              style={{ backgroundColor: "#e9f0f6", color: "#0c3b5e", padding: "8px 12px" }}
                            >
                              <i className="bi bi-cup-hot me-1"></i> Petit-déjeuner
                            </span>
                          </div>
                          <p className="small mb-2" style={{ color: "#6c757d" }}>
                            <i className="bi bi-check-circle-fill me-2" style={{ color: "#28a745" }}></i>
                            Annulation gratuite jusqu'à 24h avant l'arrivée
                          </p>
                          <p className="small mb-0" style={{ color: "#6c757d" }}>
                            <i className="bi bi-shield-check me-2" style={{ color: "#0c3b5e" }}></i>
                            Protocoles d'hygiène renforcés
                          </p>
                        </div>
                        <div className="col-md-1 text-end">
                          <button
                            className="btn btn-sm"
                            onClick={() => removeFromCart(index)}
                            style={{
                              backgroundColor: "#f8f9fa",
                              color: "#dc3545",
                              borderRadius: "50%",
                              width: "36px",
                              height: "36px",
                            }}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                      {index < cartItems.length - 1 && (
                        <div
                          className="my-4"
                          style={{
                            height: "1px",
                            background: "linear-gradient(to right, transparent, #dee2e6, transparent)",
                          }}
                        ></div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="card-footer" style={{ backgroundColor: "#f8f9fa", borderTop: "none" }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold" style={{ color: "#0c3b5e" }}>
                      Total:
                    </span>
                    <div>
                      <span className="fs-4 fw-bold" style={{ color: "#d4af37" }}>
                        {total} DHS
                      </span>
                      <span className="ms-2 text-muted small">({convertToUSD(total)} USD)</span>
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="card mb-4 shadow-sm border-0"
                style={{ borderRadius: "15px", backgroundColor: "rgba(255, 255, 255, 0.9)" }}
              >
                <div className="card-body">
                  <h5 style={{ color: "#0c3b5e", fontFamily: "Playfair Display, serif" }}>
                    <i className="bi bi-info-circle me-2"></i>
                    Informations importantes
                  </h5>
                  <div
                    className="mb-3"
                    style={{ height: "1px", background: "linear-gradient(to right, #d4af37, transparent)" }}
                  ></div>
                  <div className="row">
                    <div className="col-md-6">
                      <ul className="list-unstyled">
                        <li className="mb-2">
                          <i className="bi bi-clock me-2" style={{ color: "#0c3b5e" }}></i>
                          Check-in: à partir de 14h00
                        </li>
                        <li className="mb-2">
                          <i className="bi bi-clock-history me-2" style={{ color: "#0c3b5e" }}></i>
                          Check-out: jusqu'à 12h00
                        </li>
                      </ul>
                    </div>
                    <div className="col-md-6">
                      <ul className="list-unstyled">
                        <li className="mb-2">
                          <i className="bi bi-credit-card me-2" style={{ color: "#0c3b5e" }}></i>
                          Paiement sécurisé
                        </li>
                        <li className="mb-2">
                          <i className="bi bi-shield-check me-2" style={{ color: "#0c3b5e" }}></i>
                          Réservation garantie
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="card shadow-sm border-0 mb-4" style={{ borderRadius: "15px", overflow: "hidden" }}>
                <div
                  className="card-header"
                  style={{ backgroundColor: "#0c3b5e", color: "white", borderBottom: "none" }}
                >
                  <h4 className="mb-0" style={{ fontFamily: "Playfair Display, serif" }}>
                    <i className="bi bi-calendar-check me-2"></i>
                    Détails de la réservation
                  </h4>
                </div>
                <div className="card-body" style={{ backgroundColor: "rgba(255, 255, 255, 0.9)" }}>
                  {reservationSuccess ? (
                    <div className="text-center py-4">
                      <i className="bi bi-check-circle-fill" style={{ fontSize: "4rem", color: "#28a745" }}></i>
                      <h4 className="mt-3" style={{ color: "#0c3b5e" }}>Réservation confirmée!</h4>
                      <p>Merci pour votre réservation. Vous recevrez un email de confirmation.</p>
                    </div>
                  ) : (
                    <form onSubmit={(e) => e.preventDefault()}>
                      {reservationError && (
                        <div className="alert alert-danger" role="alert">
                          <i className="bi bi-exclamation-triangle-fill me-2"></i>
                          {reservationError}
                        </div>
                      )}
                      
                      <div className="mb-3">
                        <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                          <i className="bi bi-person me-2"></i>Nom complet
                        </label>
                        <input
                          type="text"
                          name="name"
                          placeholder="Votre nom complet"
                          className="form-control"
                          style={{
                            borderRadius: "8px",
                            padding: "12px 15px",
                            border: "1px solid #ced4da",
                          }}
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                          <i className="bi bi-envelope me-2"></i>Email
                        </label>
                        <input
                          type="email"
                          name="email"
                          placeholder="Votre adresse email"
                          className="form-control"
                          style={{
                            borderRadius: "8px",
                            padding: "12px 15px",
                            border: "1px solid #ced4da",
                          }}
                          value={formData.email}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div className="mb-3">
                        <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                          <i className="bi bi-telephone me-2"></i>Téléphone
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          placeholder="Votre numéro de téléphone"
                          className="form-control"
                          style={{
                            borderRadius: "8px",
                            padding: "12px 15px",
                            border: "1px solid #ced4da",
                          }}
                          value={formData.phone}
                          onChange={handleInputChange}
                          required
                        />
                      </div>

                      <div
                        className="mb-3"
                        style={{
                          height: "1px",
                          background: "linear-gradient(to right, transparent, #dee2e6, transparent)",
                        }}
                      ></div>

                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                            <i className="bi bi-calendar-plus me-2"></i>Arrivée
                          </label>
                          <input
                            type="date"
                            name="dateStart"
                            className="form-control"
                            style={{
                              borderRadius: "8px",
                              padding: "12px 15px",
                              border: "1px solid #ced4da",
                            }}
                            value={formData.dateStart}
                            onChange={handleInputChange}
                            min={new Date().toISOString().split("T")[0]}
                            required
                          />
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                            <i className="bi bi-calendar-minus me-2"></i>Départ
                          </label>
                          <input
                            type="date"
                            name="dateEnd"
                            className="form-control"
                            style={{
                              borderRadius: "8px",
                              padding: "12px 15px",
                              border: "1px solid #ced4da",
                            }}
                            value={formData.dateEnd}
                            onChange={handleInputChange}
                            min={formData.dateStart || new Date().toISOString().split("T")[0]}
                            required
                          />
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                            <i className="bi bi-people me-2"></i>Adultes
                          </label>
                          <select
                            name="adults"
                            className="form-select"
                            style={{
                              borderRadius: "8px",
                              padding: "12px 15px",
                              border: "1px solid #ced4da",
                            }}
                            value={formData.adults}
                            onChange={handleInputChange}
                            required
                          >
                            <option value="">Sélectionner</option>
                            {[1, 2, 3, 4, 5].map((num) => (
                              <option key={num} value={num}>
                                {num}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="col-md-6 mb-3">
                          <label className="form-label fw-bold" style={{ color: "#0c3b5e" }}>
                            <i className="bi bi-people me-2"></i>Enfants
                          </label>
                          <select
                            name="children"
                            className="form-select"
                            style={{
                              borderRadius: "8px",
                              padding: "12px 15px",
                              border: "1px solid #ced4da",
                            }}
                            value={formData.children}
                            onChange={handleInputChange}
                            required
                          >
                            <option value="">Sélectionner</option>
                            {[0, 1, 2, 3, 4].map((num) => (
                              <option key={num} value={num}>
                                {num}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {!showPayPal ? (
                        <button
                          type="submit"
                          onClick={handleConfirm}
                          className="btn w-100 py-3 mt-3"
                          disabled={isSubmitting}
                          style={{
                            backgroundColor: "#d4af37",
                            color: "white",
                            borderRadius: "8px",
                            fontWeight: "bold",
                          }}
                        >
                          {isSubmitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Traitement...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-circle me-2"></i>
                              Confirmer la réservation
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="mt-4">
                          <div
                            className="alert"
                            style={{ backgroundColor: "#e9f0f6", color: "#0c3b5e", borderRadius: "8px", border: "none" }}
                          >
                            <h5 className="mb-2" style={{ color: "#0c3b5e" }}>
                              <i className="bi bi-credit-card me-2"></i>
                              Paiement sécurisé
                            </h5>
                            <p className="mb-0">
                              Montant à payer: <strong style={{ color: "#d4af37" }}>{total} DHS</strong>
                              <span className="ms-2 text-muted">({convertToUSD(total)} USD)</span>
                            </p>
                          </div>
                          <PayPalScriptProvider
                            options={{
                              "client-id": "sb", 
                              currency: "USD",
                              intent: "capture",
                            }}
                          >
                            <PayPalButtons
                              style={{ layout: "vertical", color: "gold" }}
                              createOrder={(data, actions) => {
                                return actions.order.create({
                                  purchase_units: [
                                    {
                                      description: `Réservation Royal-Hotel - ${formData.dateStart} au ${formData.dateEnd}`,
                                      amount: {
                                        value: convertToUSD(total),
                                        currency_code: "USD",
                                      },
                                    },
                                  ],
                                })
                              }}
                              onApprove={(data, actions) => {
                                return actions.order.capture().then((details) => {
                                  handlePaymentSuccess(details)
                                })
                              }}
                              onCancel={() => {
                                alert("Paiement annulé. Vous pouvez réessayer ou choisir un autre mode de paiement.")
                              }}
                              onError={(err) => {
                                console.error("Erreur PayPal:", err)
                                setReservationError("Une erreur est survenue lors du paiement. Veuillez réessayer plus tard.")
                              }}
                              disabled={isSubmitting}
                            />
                          </PayPalScriptProvider>
                          <button
                            className="btn w-100 mt-3"
                            onClick={() => setShowPayPal(false)}
                            disabled={isSubmitting}
                            style={{
                              backgroundColor: "#f8f9fa",
                              color: "#0c3b5e",
                              borderRadius: "8px",
                              padding: "12px",
                              border: "1px solid #dee2e6",
                            }}
                          >
                            <i className="bi bi-arrow-left me-2"></i>
                            Retour au formulaire
                          </button>
                        </div>
                      )}
                    </form>
                  )}
                </div>
              </div>

              <div
                className="card shadow-sm border-0"
                style={{ borderRadius: "15px", backgroundColor: "rgba(255, 255, 255, 0.9)" }}
              >
                <div className="card-body">
                  <h5 style={{ color: "#0c3b5e", fontFamily: "Playfair Display, serif" }}>
                    <i className="bi bi-shield-lock me-2"></i>
                    Réservation sécurisée
                  </h5>
                  <div
                    className="mb-3"
                    style={{ height: "1px", background: "linear-gradient(to right, #d4af37, transparent)" }}
                  ></div>
                  <p className="small text-muted mb-0">
                    <i className="bi bi-check-circle me-2" style={{ color: "#28a745" }}></i>
                    Paiement 100% sécurisé
                  </p>
                  <p className="small text-muted mb-0">
                    <i className="bi bi-check-circle me-2" style={{ color: "#28a745" }}></i>
                    Confirmation immédiate
                  </p>
                  <p className="small text-muted mb-0">
                    <i className="bi bi-check-circle me-2" style={{ color: "#28a745" }}></i>
                    Meilleur prix garanti
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartSidebar