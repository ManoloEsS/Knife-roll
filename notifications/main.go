package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"text/template"
)

type SendRequest struct {
	To       string            `json:"to"`
	Subject  string            `json:"subject"`
	Template string            `json:"template"`
	Data     map[string]string `json:"data"`
}

var emailTemplates = map[string]string{
	"schedule_released": "Hello {{.cookName}},\n\nThe schedule for {{.weekStart}} to {{.weekEnd}} has been released. Check your shifts!",
	"shift_dropped":     "Hello {{.cookName}},\n\nA shift has been dropped on {{.shiftDate}}. It's now available for pickup!",
	"shift_picked":      "Hello {{.cookName}},\n\nYou have picked up a shift on {{.shiftDate}} at {{.shiftTime}}.",
}

func sendEmail(w http.ResponseWriter, r *http.Request) {
	var req SendRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, `{"error":"invalid request body"}`, http.StatusBadRequest)
		return
	}

	tmplStr, ok := emailTemplates[req.Template]
	if !ok {
		http.Error(w, fmt.Sprintf(`{"error":"unknown template: %s"}`, req.Template), http.StatusBadRequest)
		return
	}

	tmpl, err := template.New("email").Parse(tmplStr)
	if err != nil {
		http.Error(w, `{"error":"template parse error"}`, http.StatusInternalServerError)
		return
	}

	var body bytes.Buffer
	if err := tmpl.Execute(&body, req.Data); err != nil {
		http.Error(w, `{"error":"template execution error"}`, http.StatusInternalServerError)
		return
	}

	log.Printf("Sending email to %s: %s", req.To, req.Subject)
	log.Printf("Body: %s", body.String())

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"status": "sent",
		"to":     req.To,
	})
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "4000"
	}

	mux := http.NewServeMux()
	mux.HandleFunc("POST /send", sendEmail)
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
	})

	log.Printf("Notifications service starting on :%s", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatal(err)
	}
}
