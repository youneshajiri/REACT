"use client"

import { useState } from "react"
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js"

const PaymentPage = ({ total = 100, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  
  const amountUSD = total

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div className="card shadow">
            <div className="card-header bg-primary text-white">
              <h3 className="mb-0">Paiement sécurisé</h3>
            </div>
            <div className="card-body">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <div className="mb-4">
                <h4>Récapitulatif</h4>
                <div className="d-flex justify-content-between border-bottom py-2">
                  <span>Montant total:</span>
                  <strong>{amountUSD} USD</strong>
                </div>
              </div>

              <div className="mb-4">
                <h4>Choisissez votre méthode de paiement</h4>

                {loading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Chargement...</span>
                    </div>
                    <p className="mt-2">Traitement de votre paiement...</p>
                  </div>
                ) : (
                  <PayPalScriptProvider
                    options={{
                      "client-id": "sb", 
                      currency: "USD",
                    }}
                  >
                    <PayPalButtons
                      style={{ layout: "vertical", color: "blue" }}
                      createOrder={(data, actions) => {
                        setLoading(true)
                        setError(null)
                        return actions.order.create({
                          purchase_units: [
                            {
                              description: "Réservation Royal-Hotel",
                              amount: {
                                value: amountUSD,
                              },
                            },
                          ],
                        })
                      }}
                      onApprove={(data, actions) => {
                        return actions.order.capture().then((details) => {
                          setLoading(false)
                          const name = details.payer.name.given_name
                          alert(`Paiement effectué avec succès par ${name}!`)
                          if (onSuccess) onSuccess(details)
                        })
                      }}
                      onCancel={() => {
                        setLoading(false)
                        setError("Le paiement a été annulé.")
                        if (onCancel) onCancel()
                      }}
                      onError={(err) => {
                        setLoading(false)
                        console.error("Erreur PayPal:", err)
                        setError("Une erreur est survenue lors du paiement. Veuillez réessayer.")
                      }}
                    />
                  </PayPalScriptProvider>
                )}
              </div>

              <div className="mt-4 text-center">
                <p className="text-muted small">
                  <i className="bi bi-shield-lock me-1"></i>
                  Toutes vos informations de paiement sont sécurisées et cryptées
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PaymentPage
