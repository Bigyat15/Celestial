"use client";

import { Trash } from "lucide-react";

interface CartItemProps {
  cartItemId: number;
  name: string;
  image: string;
  price: string | number;
  quantity: number;
  stock: number;
  onQuantityChange: (cartItemId: number, newQuantity: number) => void;
  onRemove: (cartItemId: number) => void;
}

const CartItem = ({
  cartItemId,
  name,
  image,
  price,
  quantity,
  stock,
  onQuantityChange,
  onRemove,
}: CartItemProps) => {
  const numericPrice = typeof price === "string"
    ? parseFloat(price.replace(/[^\d.]/g, ""))
    : price;

  const displayPrice = typeof price === "string" && price.includes("Rs")
    ? price
    : `Rs ${price}`;

  const increase = () => {
    if (quantity < stock) {
      onQuantityChange(cartItemId, quantity + 1);
    }
  };

  const decrease = () => {
    if (quantity > 0) {
      onQuantityChange(cartItemId, quantity - 1);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between p-6 border-b border-gray-100 gap-4 hover:bg-gray-50/50 transition-colors group">
      <div className="flex items-center w-full sm:w-auto">
        <div className="w-24 h-24 flex-shrink-0 relative overflow-hidden rounded-xl border border-gray-100 shadow-sm">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
          />
        </div>

        <div className="flex-1 ml-4 sm:ml-6">
          <h3 className="text-lg sm:text-xl font-medium text-gray-800 line-clamp-1">{name}</h3>
          <p className="text-base sm:text-lg text-stone-500 font-semibold">{displayPrice}</p>
          <div className="mt-2 space-y-1">
            <p className="text-sm text-gray-400">
              Total: <span className="text-gray-600 font-medium">Rs {(numericPrice * quantity).toFixed(2)}</span>
            </p>
            <p className="text-[11px] uppercase tracking-widest text-gray-400 font-bold">Stock: {stock}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between w-full sm:w-auto gap-8 sm:gap-4 border-t sm:border-0 pt-4 sm:pt-0">
        <div className="flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden shadow-sm">
          <button 
            onClick={decrease} 
            className="px-4 py-2 hover:bg-gray-50 text-gray-500 transition-colors disabled:opacity-30"
            disabled={quantity <= 1}
          >
            −
          </button>

          <span className="w-10 text-center font-medium text-gray-700">{quantity}</span>

          <button 
            onClick={increase} 
            className="px-4 py-2 hover:bg-gray-50 text-gray-500 transition-colors disabled:opacity-30"
            disabled={quantity >= stock}
          >
            +
          </button>
        </div>

        <button
          onClick={() => onRemove(cartItemId)}
          className="p-2 text-stone-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all active:scale-95"
          title="Remove item"
        >
          <Trash size={20} />
        </button>
      </div>
    </div>
  );
};

export default CartItem;
