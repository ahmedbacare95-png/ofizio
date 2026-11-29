"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState } from "react";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

export default function ReferralsPage() {
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState("");
  const [referralUrl, setReferralUrl] = useState("");
  const [totalPoints, setTotalPoints] = useState(0);
  const [referralCount, setReferralCount] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        const refSnap = await getDoc(doc(db, "referral_codes", user.uid));
        if (refSnap.exists()) {
          setReferralCode(refSnap.data().code);
          setReferralUrl(`${window.location.origin}/register?ref=${refSnap.data().code}`);
        }
        
        const ledgerSnap = await getDocs(query(collection(db, "reward_ledger"), where("userId", "==", user.uid)));
        let pts = 0; ledgerSnap.forEach(d => { if(d.data().type === "earned") pts += d.data().points; });
        setTotalPoints(pts);

        const refs = await getDocs(query(collection(db, "referrals"), where("referrerId", "==", user.uid)));
        setReferralCount(refs.size);
      };
      fetchData();
    }
  }, [user]);

  const handleCopy = () => {
    navigator.clipboard.writeText(referralUrl);
    setIsCopied(true); setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {referralCode ? (
        <>
          <div className="bg-brand-900 rounded-2xl p-8 text-white relative overflow-hidden shadow-lg">
            <div className="relative z-10">
              <h2 className="text-2xl font-bold mb-2">Invita a un colega y gana</h2>
              <p className="text-gray-300 mb-6">Tu amigo obtiene un 20% de descuento y tú ganas 10 puntos (0.50€).</p>
              
              <div className="bg-white/10 border border-white/20 rounded-lg p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-400">Tu código</p>
                  <p className="text-2xl font-bold tracking-widest text-accent-500">{referralCode}</p>
                </div>
                <button onClick={handleCopy} className={`px-6 py-2 rounded-lg font-bold transition ${isCopied ? "bg-green-500 text-white" : "bg-accent-500 text-brand-900 hover:bg-accent-400"}`}>
                  {isCopied ? "¡Copiado!" : "Compartir Enlace"}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
               <div>
                  <p className="text-sm text-gray-500 font-medium">Puntos Totales</p>
                  <p className="text-4xl font-bold text-brand-900 mt-2">{totalPoints}</p>
               </div>
               <div className="w-16 h-16 bg-yellow-50 text-3xl flex items-center justify-center rounded-full">⭐</div>
             </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
               <div>
                  <p className="text-sm text-gray-500 font-medium">Amigos Invitados</p>
                  <p className="text-4xl font-bold text-brand-900 mt-2">{referralCount}</p>
               </div>
               <div className="w-16 h-16 bg-blue-50 text-3xl flex items-center justify-center rounded-full">👥</div>
             </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-10 text-center rounded-2xl border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Programa de Referidos</h2>
          <p className="text-gray-500">Necesitas ser Profesional para desbloquear tu código de referidos.</p>
        </div>
      )}
    </div>
  );
}