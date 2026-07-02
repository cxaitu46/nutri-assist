import React, { useState } from "react";
import { UserCheck, User, Activity } from "lucide-react";
import { User as UserType } from "../types";

interface ProfileSettingsProps {
  token: string;
  user: UserType;
  onProfileUpdated: (updatedUser: UserType) => void;
}

export default function ProfileSettings({ token, user, onProfileUpdated }: ProfileSettingsProps) {
  const [username, setUsername] = useState(user.username);
  const [age, setAge] = useState(user.age);
  const [weight, setWeight] = useState(user.weight);
  const [height, setHeight] = useState(user.height);
  const [gender, setGender] = useState(user.gender);
  const [activityLevel, setActivityLevel] = useState(user.activityLevel);
  const [goal, setGoal] = useState(user.goal);

  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError("");

    try {
      const response = await fetch("/api/users/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          username,
          age: Number(age),
          weight: Number(weight),
          height: Number(height),
          gender,
          activityLevel,
          goal
        })
      });

      if (!response.ok) {
        throw new Error("Failed to update profile statistics");
      }

      const data = await response.json();
      onProfileUpdated(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Something went wrong updating parameters.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="profile-settings-section" className="max-w-2xl bg-white border border-[#CBD5E1] p-6 rounded-none">
      <div className="flex items-center gap-3 border-b border-[#CBD5E1] pb-4 mb-6">
        <div className="w-10 h-10 bg-slate-100 border border-[#CBD5E1] text-[#0F172A] flex items-center justify-center rounded-none">
          <User className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-xs font-black uppercase tracking-[0.15em] text-[#0F172A]">Profile Parameters</h3>
          <p className="text-[10px] uppercase font-bold text-slate-400 mt-1">Keep biometric details up to date for precise advice</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {success && (
          <div className="rounded-none bg-emerald-50 border border-[#22C55E]/20 p-4 text-xs font-bold uppercase tracking-wider text-[#22C55E]">
            Profile parameters updated successfully!
          </div>
        )}

        {error && (
          <div className="rounded-none bg-rose-50 border border-rose-200 p-4 text-xs font-bold uppercase tracking-wider text-rose-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Age (years)</label>
            <input
              type="number"
              min="1"
              max="120"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              min="10"
              max="500"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Height (cm)</label>
            <input
              type="number"
              min="50"
              max="300"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs focus:outline-none focus:border-[#0F172A]"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Activity Factor</label>
            <select
              value={activityLevel}
              onChange={(e) => setActivityLevel(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
            >
              <option value="sedentary">Sedentary (minimal exercise)</option>
              <option value="light">Light (exercise 1-2 days/week)</option>
              <option value="moderate">Moderate (exercise 3-5 days/week)</option>
              <option value="active">Active (intensive training daily)</option>
              <option value="very_active">Very Active (heavy physical labor/pro athlete)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#64748B] mb-1.5">Diet Goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-none text-xs bg-white focus:outline-none focus:border-[#0F172A]"
            >
              <option value="lose_weight">Lose Body Weight</option>
              <option value="maintain">Maintain Current Weight</option>
              <option value="gain_weight">Build Muscle / Gain Weight</option>
            </select>
          </div>
        </div>

        <div className="bg-[#F8FAFC] border border-[#CBD5E1] p-3.5 flex gap-2.5 items-start rounded-none">
          <Activity className="h-4.5 w-4.5 text-slate-500 shrink-0 mt-0.5" />
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500 leading-relaxed font-sans">
            Your body mass index (BMI) is: <span className="text-[#0F172A]">{(weight / ((height/100) * (height/100))).toFixed(1)}</span>. Generating new dietary recommendations will dynamically target these parameters.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 bg-[#0F172A] hover:bg-slate-800 text-white rounded-none text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          {saving ? "Saving Changes..." : (
            <>
              <UserCheck className="h-4.5 w-4.5" />
              <span>Update Biometric Profile</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
