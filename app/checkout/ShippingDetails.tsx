"use client";

import React from "react";
import { Truck, MapPin, Phone, User, Calendar } from "lucide-react";

interface ShippingDetailsProps {
  data: {
    firstName: string;
    lastName: string;
    address: string;
    apartment?: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
  orderId?: string;
  estimatedDelivery?: string;
}

const ShippingDetails = ({
  data,
  orderId = "CB-78291",
  estimatedDelivery = "3-5 Business Days",
}: ShippingDetailsProps) => {
  return (
    <div className="bg-white border border-stone-100 rounded-3xl p-6 md:p-10 shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center justify-between mb-10 border-b border-stone-50 pb-8">
        <div>
          <h2 className="text-3xl font-serif text-stone-900 tracking-tight">
            Shipping Details
          </h2>
          <p className="text-stone-400 text-xs mt-2 uppercase tracking-[0.2em] font-bold">
            Order #{orderId}
          </p>
        </div>
        <div className="w-14 h-14 bg-stone-50 rounded-2xl flex items-center justify-center text-stone-600 shadow-inner">
          <Truck size={28} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="mt-1.5 p-2 bg-stone-50 rounded-lg text-stone-400">
              <User size={20} />
            </div>
            <div>
              <p className="text-stone-400 text-xs uppercase tracking-widest mb-1.5 font-bold">
                Recipient
              </p>
              <p className="text-lg font-medium text-stone-800">
                {data.firstName} {data.lastName}
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="mt-1.5 p-2 bg-stone-50 rounded-lg text-stone-400">
              <Phone size={20} />
            </div>
            <div>
              <p className="text-stone-400 text-xs uppercase tracking-widest mb-1.5 font-bold">
                Contact
              </p>
              <p className="text-base text-stone-700 font-medium">
                {data.phone}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-start space-x-4">
            <div className="mt-1.5 p-2 bg-stone-50 rounded-lg text-stone-400">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-stone-400 text-xs uppercase tracking-widest mb-1.5 font-bold">
                Delivery Address
              </p>
              <p className="text-base text-stone-700 leading-relaxed font-medium">
                {data.address}
                {data.apartment ? `, ${data.apartment}` : ""}
                <br />
                {data.city}, {data.state} {data.zipCode}
                <br />
                Nepal
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="mt-1.5 p-2 bg-stone-50 rounded-lg text-stone-400">
              <Calendar size={20} />
            </div>
            <div>
              <p className="text-stone-400 text-xs uppercase tracking-widest mb-1.5 font-bold">
                Estimated Delivery
              </p>
              <p className="text-emerald-600 text-base font-semibold">
                Within {estimatedDelivery}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 p-5 bg-stone-50 rounded-2xl border border-stone-100 flex items-center space-x-4">
        <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-stone-500 flex-shrink-0">
          <Truck size={18} />
        </div>
        <p className="text-sm text-stone-500 leading-relaxed">
          You'll receive a tracking link via SMS once your order has been
          dispatched from our Kathmandu warehouse.
        </p>
      </div>
    </div>
  );
};

export default ShippingDetails;
