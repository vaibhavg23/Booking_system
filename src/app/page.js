"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Send, Plane, Hotel, MapPin, Calendar, Users, CreditCard, Tag, CheckCircle } from 'lucide-react';

const FlightHotelBookingChatbot = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [bookingState, setBookingState] = useState('initial');
  const [bookingData, setBookingData] = useState({
    from: '',
    to: '',
    departDate: '',
    returnDate: '',
    passengers: 1,
    hotelNights: 1,
    flightPrice: 0,
    hotelPrice: 0,
    totalPrice: 0
  });
  const [selectedCard, setSelectedCard] = useState(null);
  const messagesEndRef = useRef(null);

  const cards = [
    {
      id: 'sbi_simplyclick',
      name: 'SBI SimplyCLICK Visa Card',
      type: 'Visa',
      description: 'A great card for online shopping and partners',
      flightDiscount: 8,
      hotelDiscount: 12,
      benefits: [
        '10X reward points on online shopping',
        'Complimentary railway lounge access',
        '1% fuel surcharge waiver',
        'Annual fee waiver on spending ₹1 lakh'
      ]
    },
    {
      id: 'sbi_elite',
      name: 'SBI Card ELITE Mastercard',
      type: 'Mastercard',
      description: 'A premium card with travel and lifestyle benefits',
      flightDiscount: 15,
      hotelDiscount: 18,
      benefits: [
        'Complimentary airport lounge access (domestic & international)',
        'Golf privileges at partner courses',
        'Concierge services',
        'Travel insurance up to ₹50 lakhs'
      ]
    }
  ];

  const cities = ['Delhi', 'Mumbai', 'Bangalore', 'Kolkata', 'Chennai', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Goa'];

  useEffect(() => {
    addBotMessage("Hello! 👋 Welcome to your Travel Booking Assistant. I can help you book flights and hotel rooms together. Let's start planning your trip!");
    setTimeout(() => {
      addBotMessage("Where are you traveling from?", 'from_city');
    }, 800);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addBotMessage = (text, type = 'text', data = null) => {
    setMessages(prev => [...prev, { sender: 'bot', text, type, data, timestamp: new Date() }]);
  };

  const addUserMessage = (text) => {
    setMessages(prev => [...prev, { sender: 'user', text, timestamp: new Date() }]);
  };

  const calculateFlightPrice = (from, to, passengers) => {
    const basePrice = 5000;
    const distanceFactor = Math.random() * 3000 + 2000;
    return Math.round((basePrice + distanceFactor) * passengers);
  };

  const calculateHotelPrice = (nights) => {
    const perNightPrice = 3500;
    return perNightPrice * nights;
  };

  const handleCitySelect = (city, type) => {
    if (type === 'from') {
      addUserMessage(city);
      setBookingData(prev => ({ ...prev, from: city }));
      setBookingState('to_city');
      setTimeout(() => {
        addBotMessage(`Great! You're traveling from ${city}. Where would you like to go?`, 'to_city');
      }, 500);
    } else if (type === 'to') {
      addUserMessage(city);
      setBookingData(prev => ({ ...prev, to: city }));
      setBookingState('depart_date');
      setTimeout(() => {
        addBotMessage(`Perfect! ${bookingData.from} to ${city}. When would you like to depart?`, 'depart_date');
      }, 500);
    }
  };

  const handleDateSelect = (date, type) => {
    if (type === 'depart') {
      addUserMessage(date);
      setBookingData(prev => ({ ...prev, departDate: date }));
      setBookingState('return_date');
      setTimeout(() => {
        addBotMessage('When would you like to return?', 'return_date');
      }, 500);
    } else if (type === 'return') {
      addUserMessage(date);
      setBookingData(prev => ({ ...prev, returnDate: date }));
      setBookingState('passengers');
      setTimeout(() => {
        addBotMessage('How many passengers will be traveling?', 'passengers');
      }, 500);
    }
  };

  const handlePassengerSelect = (count) => {
    addUserMessage(`${count} passenger${count > 1 ? 's' : ''}`);
    setBookingData(prev => ({ ...prev, passengers: count }));
    setBookingState('hotel_nights');
    setTimeout(() => {
      addBotMessage('How many nights would you like to stay at a medium-range hotel?', 'hotel_nights');
    }, 500);
  };

  const handleHotelNights = (nights) => {
    addUserMessage(`${nights} night${nights > 1 ? 's' : ''}`);

    const flightPrice = calculateFlightPrice(bookingData.from, bookingData.to, bookingData.passengers);
    const hotelPrice = calculateHotelPrice(nights);
    const totalPrice = flightPrice + hotelPrice;

    const updatedData = {
      ...bookingData,
      hotelNights: nights,
      flightPrice: flightPrice,
      hotelPrice: hotelPrice,
      totalPrice: totalPrice
    };

    setBookingData(updatedData);
    setBookingState('show_summary');

    setTimeout(() => {
      addBotMessage('Let me prepare your booking summary...', 'loading');
      setTimeout(() => {
        addBotMessage('Here is your booking summary:', 'summary', updatedData);
      }, 1500);
    }, 500);
  };

  const handleBookConfirmation = (confirmed) => {
    if (confirmed) {
      addUserMessage('Yes, book this');
      setBookingState('card_selection');
      setTimeout(() => {
        addBotMessage('Excellent choice! To proceed with your booking, please select your SBI card. You can get exclusive discounts on your total booking amount!', 'cards', cards);
      }, 500);
    } else {
      addUserMessage('Let me modify the booking');
      setTimeout(() => {
        addBotMessage("No problem! Let's start over. Where are you traveling from?", 'from_city');
        setBookingState('from_city');
        setBookingData({
          from: '',
          to: '',
          departDate: '',
          returnDate: '',
          passengers: 1,
          hotelNights: 1,
          flightPrice: 0,
          hotelPrice: 0,
          totalPrice: 0
        });
      }, 500);
    }
  };

  const handleCardSelect = (card) => {
    setSelectedCard(card);
    addUserMessage(`I'll use ${card.name}`);

    const flightDiscount = Math.round(bookingData.flightPrice * card.flightDiscount / 100);
    const hotelDiscount = Math.round(bookingData.hotelPrice * card.hotelDiscount / 100);
    const totalDiscount = flightDiscount + hotelDiscount;
    const finalPrice = bookingData.totalPrice - totalDiscount;

    setTimeout(() => {
      addBotMessage(
        `Fantastic! With your ${card.name}, you'll receive amazing discounts!`,
        'discount_breakdown',
        {
          card: card,
          flightPrice: bookingData.flightPrice,
          hotelPrice: bookingData.hotelPrice,
          flightDiscount: flightDiscount,
          hotelDiscount: hotelDiscount,
          flightDiscountPercent: card.flightDiscount,
          hotelDiscountPercent: card.hotelDiscount,
          totalDiscount: totalDiscount,
          originalPrice: bookingData.totalPrice,
          finalPrice: finalPrice
        }
      );

      setTimeout(() => {
        addBotMessage('Would you like to proceed with the payment?', 'final_confirm');
      }, 1000);

      setBookingState('final_confirmation');
      setBookingData(prev => ({
        ...prev,
        selectedCard: card,
        finalPrice: finalPrice,
        totalDiscount: totalDiscount
      }));
    }, 500);
  };

  const handleFinalConfirmation = (confirmed) => {
    if (confirmed) {
      addUserMessage('Yes, proceed with payment');
      setBookingState('processing');

      setTimeout(() => {
        addBotMessage('Processing your booking and payment...', 'loading');
        setTimeout(() => {
          addBotMessage(
            'Booking Confirmed Successfully! 🎉',
            'success',
            {
              ...bookingData,
              bookingId: 'BK' + Math.random().toString(36).substr(2, 9).toUpperCase(),
              pnr: 'PNR' + Math.random().toString(36).substr(2, 6).toUpperCase()
            }
          );
          setTimeout(() => {
            addBotMessage('Thank you for booking with us! Would you like to make another booking?', 'restart');
          }, 2000);
        }, 2500);
      }, 500);
    } else {
      addUserMessage('Let me choose a different card');
      setTimeout(() => {
        addBotMessage('Sure! Please select your preferred SBI card:', 'cards', cards);
        setBookingState('card_selection');
      }, 500);
    }
  };

  const handleRestart = () => {
    addUserMessage('Yes, make a new booking');
    setBookingState('initial');
    setSelectedCard(null);
    setBookingData({
      from: '',
      to: '',
      departDate: '',
      returnDate: '',
      passengers: 1,
      hotelNights: 1,
      flightPrice: 0,
      hotelPrice: 0,
      totalPrice: 0
    });
    setTimeout(() => {
      addBotMessage("Great! Let's plan your next trip. Where are you traveling from?", 'from_city');
    }, 500);
  };

  const handleSendMessage = () => {
    if (!input.trim()) return;

    addUserMessage(input);
    setTimeout(() => {
      addBotMessage("I'm here to help you book flights and hotels! Please use the options provided to continue with your booking.");
    }, 500);
    setInput('');
  };

  const renderMessage = (msg, index) => {
    if (msg.sender === 'user') {
      return (
        <div key={index} className="flex justify-end mb-4">
          <div className="bg-blue-600 text-white rounded-2xl px-5 py-3 max-w-md shadow-md">
            {msg.text}
          </div>
        </div>
      );
    }

    return (
      <div key={index} className="flex justify-start mb-4">
        <div className="bg-white rounded-2xl px-5 py-4 max-w-2xl shadow-md">
          
          {/* Normal Text */}
          {msg.type === 'text' && <p className="text-black">{msg.text}</p>}

          {/* City Selection */}
          {(msg.type === 'from_city' || msg.type === 'to_city') && (
            <div>
              <p className="mb-3 text-black">{msg.text}</p>
              <div className="grid grid-cols-2 gap-2">
                {cities.map(city => (
                  <button
                    key={city}
                    onClick={() => handleCitySelect(city, msg.type === 'from_city' ? 'from' : 'to')}
                    className="bg-blue-50 border-2 border-blue-400 text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-100 transition flex items-center gap-2 text-sm font-medium"
                    disabled={msg.type === 'to_city' && city === bookingData.from}
                  >
                    <MapPin size={16} />
                    {city}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Date Selection */}
          {(msg.type === 'depart_date' || msg.type === 'return_date') && (
            <div>
              <p className="mb-3 text-black">{msg.text}</p>
              <div className="grid grid-cols-2 gap-2">
                {['Dec 20, 2024', 'Dec 22, 2024', 'Dec 25, 2024', 'Dec 28, 2024', 'Jan 1, 2025', 'Jan 5, 2025'].map(date => (
                  <button
                    key={date}
                    onClick={() => handleDateSelect(date, msg.type === 'depart_date' ? 'depart' : 'return')}
                    className="bg-purple-50 border-2 border-purple-400 text-purple-700 px-3 py-2 rounded-lg hover:bg-purple-100 transition flex items-center gap-2 text-sm font-medium"
                  >
                    <Calendar size={16} />
                    {date}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Passenger Count */}
          {msg.type === 'passengers' && (
            <div>
              <p className="mb-3 text-black">{msg.text}</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map(count => (
                  <button
                    key={count}
                    onClick={() => handlePassengerSelect(count)}
                    className="bg-green-50 border-2 border-green-400 text-green-700 px-4 py-2 rounded-lg hover:bg-green-100 transition flex items-center gap-2 font-medium"
                  >
                    <Users size={18} />
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Hotel Nights */}
          {msg.type === 'hotel_nights' && (
            <div>
              <p className="mb-3 text-black">{msg.text}</p>
              <div className="flex gap-2 flex-wrap">
                {[1, 2, 3, 4, 5, 7].map(nights => (
                  <button
                    key={nights}
                    onClick={() => handleHotelNights(nights)}
                    className="bg-orange-50 border-2 border-orange-400 text-orange-700 px-4 py-2 rounded-lg hover:bg-orange-100 transition flex items-center gap-2 font-medium"
                  >
                    <Hotel size={18} />
                    {nights} {nights === 1 ? 'Night' : 'Nights'}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Loading */}
          {msg.type === 'loading' && (
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-5 w-5 border-3 border-blue-500 border-t-transparent"></div>
              <span className="text-black">{msg.text}</span>
            </div>
          )}

          {/* Summary */}
          {msg.type === 'summary' && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-300">
              <h3 className="font-bold text-xl text-blue-800 mb-4 flex items-center gap-2">
                <Plane size={24} />
                Your Travel Package
              </h3>

              <div className="space-y-3 mb-4">

                {/* Flight */}
                <div className="bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-2 font-semibold text-blue-700 mb-2">
                    <Plane size={18} />
                    Flight Details
                  </div>
                  <div className="text-sm space-y-1 ml-6 text-black">
                    <div><span className="font-medium">Route:</span> {msg.data.from} → {msg.data.to}</div>
                    <div><span className="font-medium">Departure:</span> {msg.data.departDate}</div>
                    <div><span className="font-medium">Return:</span> {msg.data.returnDate}</div>
                    <div><span className="font-medium">Passengers:</span> {msg.data.passengers}</div>
                    <div className="font-semibold text-blue-600 pt-1">Price: ₹{msg.data.flightPrice}</div>
                  </div>
                </div>

                {/* Hotel */}
                <div className="bg-white p-3 rounded-lg">
                  <div className="flex items-center gap-2 font-semibold text-green-700 mb-2">
                    <Hotel size={18} />
                    Hotel Details
                  </div>
                  <div className="text-sm space-y-1 ml-6 text-black">
                    <div><span className="font-medium">Location:</span> {msg.data.to}</div>
                    <div><span className="font-medium">Category:</span> Medium Range Hotel</div>
                    <div><span className="font-medium">Nights:</span> {msg.data.hotelNights}</div>
                    <div className="font-semibold text-green-600 pt-1">Price: ₹{msg.data.hotelPrice}</div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg border-2 border-blue-400">
                <div className="flex justify-between items-center text-xl font-bold">
                  <span className="text-black">Total Price:</span>
                  <span className="text-blue-700">₹{msg.data.totalPrice}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleBookConfirmation(true)}
                  className="flex-1 bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition font-semibold shadow-md"
                >
                  Book This
                </button>
                <button
                  onClick={() => handleBookConfirmation(false)}
                  className="flex-1 bg-gray-300 text-black px-6 py-3 rounded-lg hover:bg-gray-400 transition font-semibold"
                >
                  Modify
                </button>
              </div>
            </div>
          )}

          {/* Card Selection */}
          {msg.type === 'cards' && (
            <div>
              <p className="mb-4 text-black">{msg.text}</p>
              <div className="space-y-3">
                {msg.data.map(card => (
                  <button
                    key={card.id}
                    onClick={() => handleCardSelect(card)}
                    className="w-full text-left bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-5 rounded-xl hover:from-indigo-700 hover:to-purple-800 transition shadow-lg transform hover:scale-105"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-bold text-lg">{card.name}</div>
                        <div className="text-sm opacity-90 mt-1 text-white">{card.description}</div>
                      </div>
                      <CreditCard size={32} />
                    </div>
                    <div className="text-xs mt-3 space-y-1 opacity-90">
                      <div>✓ {card.benefits[0]}</div>
                      <div>✓ {card.benefits[1]}</div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-white border-opacity-30 flex gap-4 text-sm font-semibold">
                      <span>Flight: {card.flightDiscount}% OFF</span>
                      <span>Hotel: {card.hotelDiscount}% OFF</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Discount Breakdown */}
          {msg.type === 'discount_breakdown' && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-5 rounded-xl border-2 border-green-400">
              <div className="flex items-center gap-2 mb-4">
                <Tag className="text-green-600" size={24} />
                <span className="font-bold text-xl text-green-700">Exclusive Discounts Applied! 🎉</span>
              </div>

              <div className="bg-white p-4 rounded-lg mb-4">
                <div className="font-semibold text-black mb-2">Card Details:</div>
                <div className="text-sm space-y-1 text-black">
                  <div className="font-bold text-indigo-700">{msg.data.card.name}</div>
                  <div className="text-black">{msg.data.card.description}</div>
                </div>
              </div>

              <div className="space-y-3 text-sm bg-white p-4 rounded-lg">
                <div className="font-semibold text-black mb-2">Discount Breakdown:</div>

                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Plane size={16} className="text-blue-600" />
                    Flight Price:
                  </span>
                  <span className="font-semibold text-black">₹{msg.data.flightPrice}</span>
                </div>

                <div className="flex justify-between items-center text-green-600">
                  <span className="ml-6">Discount ({msg.data.flightDiscountPercent}%):</span>
                  <span className="font-semibold text-black">- ₹{msg.data.flightDiscount}</span>
                </div>

                <div className="border-t pt-2"></div>

                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-2">
                    <Hotel size={16} className="text-orange-600" />
                    Hotel Price:
                  </span>
                  <span className="font-semibold text-black">₹{msg.data.hotelPrice}</span>
                </div>

                <div className="flex justify-between items-center text-green-600">
                  <span className="ml-6">Discount ({msg.data.hotelDiscountPercent}%):</span>
                  <span className="font-semibold text-black">- ₹{msg.data.hotelDiscount}</span>
                </div>

                <div className="border-t-2 border-gray-300 pt-3 mt-2"></div>

                <div className="flex justify-between items-center text-black">
                  <span>Original Total:</span>
                  <span className="line-through">₹{msg.data.originalPrice}</span>
                </div>

                <div className="flex justify-between items-center text-green-600 font-semibold">
                  <span>Total Savings:</span>
                  <span>₹{msg.data.totalDiscount}</span>
                </div>

                <div className="flex justify-between items-center text-2xl font-bold text-blue-700 bg-blue-50 p-3 rounded-lg mt-2">
                  <span>Final Price:</span>
                  <span>₹{msg.data.finalPrice}</span>
                </div>
              </div>

              <div className="mt-4 bg-indigo-50 p-3 rounded-lg border border-indigo-200">
                <div className="text-xs font-semibold text-indigo-800 mb-2">Additional Card Benefits:</div>
                <div className="text-xs text-black space-y-1">
                  {msg.data.card.benefits.map((benefit, i) => (
                    <div key={i}>• {benefit}</div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Final Confirmation */}
          {msg.type === 'final_confirm' && (
            <div>
              <p className="mb-3 text-black">{msg.text}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => handleFinalConfirmation(true)}
                  className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition font-semibold flex-1 shadow-md"
                >
                  ✓ Proceed with Payment
                </button>
                <button
                  onClick={() => handleFinalConfirmation(false)}
                  className="bg-gray-300 text-black px-6 py-3 rounded-lg hover:bg-gray-400 transition font-semibold"
                >
                  Change Card
                </button>
              </div>
            </div>
          )}

          {/* SUCCESS MESSAGE (COMPLETED) */}
          {msg.type === 'success' && (
            <div className="bg-green-50 border-2 border-green-500 p-6 rounded-xl">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="text-green-600" size={32} />
                <span className="text-xl font-bold text-green-700">Booking Confirmed! 🎉</span>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm mb-3">
                <div className="font-semibold text-black mb-1">Booking ID:</div>
                <div className="text-blue-700 font-bold">{msg.data.bookingId}</div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm mb-3">
                <div className="font-semibold text-black mb-1">PNR Number:</div>
                <div className="text-indigo-700 font-bold">{msg.data.pnr}</div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="font-semibold text-black mb-1">Final Amount Paid:</div>
                <div className="text-green-700 font-bold text-lg">₹{msg.data.finalPrice}</div>
              </div>
            </div>
          )}

          {/* Restart Option */}
          {msg.type === 'restart' && (
            <div>
              <p className="mb-3 text-black">{msg.text}</p>
              <div className="flex gap-2">
                <button
                  onClick={handleRestart}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold flex-1 shadow-md"
                >
                  Yes, Book Again
                </button>
                <button
                  onClick={() => addUserMessage("No, thanks")}
                  className="bg-gray-300 text-black px-6 py-3 rounded-lg hover:bg-gray-400 transition font-semibold flex-1"
                >
                  No
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto mt-10 bg-gray-100 rounded-2xl shadow-xl p-5">
      <div className="h-[600px] overflow-y-auto pr-2">
        {messages.map((msg, index) => renderMessage(msg, index))}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex gap-2 mt-4">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-black"
        />
        <button
          onClick={handleSendMessage}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition flex items-center gap-2"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

export default FlightHotelBookingChatbot;
