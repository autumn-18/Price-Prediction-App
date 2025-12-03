import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./components/ui/card";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Checkbox } from "./components/ui/checkbox";
import { Label } from "./components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./components/ui/select";
import { Loader2 } from "lucide-react"; 

function App() {
  // State to hold all form data
  const [formData, setFormData] = useState({
    area: '',
    bedrooms: '',
    parking: 0,
    mainroad: 0,
    guestroom: 0,
    basement: 0,
    hotwater: 0,
    furnishing: 0 // 0: Unfurnished, 1: Semi, 2: Furnished
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 1. Handle Standard Text/Number Inputs
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: Number(e.target.value) });
  };

  // 2. Handle Shadcn Select Component
  // (Shadcn passes the value directly, not an event object)
  const handleSelectChange = (value) => {
    setFormData({ ...formData, furnishing: Number(value) });
  };

  // 3. Handle Shadcn Checkbox Component
  // (Shadcn passes a boolean directly)
  const handleCheckboxChange = (field, checked) => {
    setFormData({ ...formData, [field]: checked ? 1 : 0 });
  };

  // 4. Submit to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);
    setError(null);
    
    try {
      // Ensure backend is running on port 5000
      const response = await fetch('http://localhost:5000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to connect to server");

      const data = await response.json();
      setPrediction(data.price);
    } catch (error) {
      console.error("Error:", error);
      setError("Could not calculate price. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  // Helper: Format number to Indian Rupees
  const formatRupee = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-100 w-[100%] flex items-center justify-center p-4 font-sans">
      <Card className="w-full max-w-lg shadow-xl border-slate-200">
        
        <CardHeader className="text-center space-y-1">
          <CardTitle className="text-2xl font-bold text-slate-900">
            🏡 Real Estate AI
          </CardTitle>
          <CardDescription className="text-slate-500">
            Predict property value with Deep Learning
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            
            {/* Section 1: Key Metrics */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="area" className="text-slate-600">Area (sq ft)</Label>
                <Input 
                  id="area" name="area" type="number" placeholder="e.g. 4500" required 
                  onChange={handleChange} 
                  className="bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bedrooms" className="text-slate-600">Bedrooms</Label>
                <Input 
                  id="bedrooms" 
                  name="bedrooms" 
                  type="number" 
                  placeholder="e.g. 3" 
                  required 
                  onChange={handleChange} 
                  className="bg-white"
                />
              </div>
            </div>

            {/* Section 2: Details */}
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label htmlFor="parking" className="text-slate-600">
                  Parking Spots: <span className="font-bold text-slate-800">{formData.parking}</span>
                </Label>
                <Input 
                  id="parking" name="parking" type="range" min="0" max="3" 
                  value={formData.parking} onChange={handleChange}
                  className="cursor-pointer h-10 py-3" 
                />
              </div>
              
              <div className="space-y-2">
                <Label className="text-slate-600">Furnishing</Label>
                <Select onValueChange={handleSelectChange}>
                  <SelectTrigger className="bg-white">
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Unfurnished</SelectItem>
                    <SelectItem value="1">Semi-Furnished</SelectItem>
                    <SelectItem value="2">Furnished</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Section 3: Amenities (Checkboxes) */}
            <div className="space-y-3 pt-2">
              <Label className="text-slate-600">Premium Features</Label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'mainroad', label: 'Main Road Access' },
                  { id: 'guestroom', label: 'Guest Room' },
                  { id: 'basement', label: 'Basement' },
                  { id: 'hotwater', label: 'Hot Water Supply' },
                ].map((item) => (
                  <div 
                    key={item.id} 
                    className="flex items-center space-x-3 border border-slate-100 p-3 rounded-lg bg-white hover:border-slate-300 transition-colors"
                  >
                    <Checkbox 
                      id={item.id} 
                      onCheckedChange={(checked) => handleCheckboxChange(item.id, checked)}
                      className="data-[state=checked]:bg-slate-900 data-[state=checked]:border-slate-900"
                    />
                    <Label htmlFor={item.id} className="cursor-pointer font-medium text-slate-700 text-sm">
                      {item.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-2">
            {/* Action Button */}
            <Button 
              type="submit" 
              className="w-full bg-slate-900 hover:bg-slate-800 mt-6 text-white h-11 text-md font-semibold" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing Market...
                </>
              ) : (
                'Predict Market Price'
              )}
            </Button>

            {/* Error Message */}
            {error && (
              <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded w-full">
                {error}
              </div>
            )}

            {/* Result Display */}
            {prediction !== null && (
              <div className="w-full bg-emerald-50 border border-emerald-100 rounded-xl p-6 text-center animate-in fade-in slide-in-from-bottom-2 duration-500">
                <p className="text-xs text-emerald-600 font-bold uppercase tracking-widest mb-1">
                  Estimated Valuation
                </p>
                <p className="text-4xl font-extrabold text-emerald-700">
                  {formatRupee(prediction)}
                </p>
              </div>
            )}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default App;