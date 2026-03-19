'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';
import { Upload, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Building {
  id: string;
  name: string;
  floors?: Floor[];
}

interface Floor {
  id: string;
  floor_number: number;
  rooms?: Room[];
}

interface Room {
  id: string;
  room_number: string;
}

export default function VideoUploadPage() {
  const router = useRouter();
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  const [selectedBuilding, setSelectedBuilding] = useState('');
  const [selectedFloor, setSelectedFloor] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch buildings on mount
  useEffect(() => {
    const fetchBuildings = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/buildings');
        const data = await response.json();
        setBuildings(data);
      } catch (error) {
        console.error('Error fetching buildings:', error);
        setMessage({ type: 'error', text: 'Failed to load buildings' });
      } finally {
        setLoading(false);
      }
    };

    fetchBuildings();
  }, []);

  // Update floors when building changes
  useEffect(() => {
    if (selectedBuilding) {
      const building = buildings.find((b) => b.id === selectedBuilding);
      setFloors(building?.floors || []);
      setSelectedFloor('');
      setSelectedRoom('');
      setRooms([]);
    }
  }, [selectedBuilding, buildings]);

  // Update rooms when floor changes
  useEffect(() => {
    if (selectedFloor) {
      const floor = floors.find((f) => f.id === selectedFloor);
      setRooms(floor?.rooms || []);
      setSelectedRoom('');
    }
  }, [selectedFloor, floors]);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      setMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRoom || !videoFile) {
      setMessage({ type: 'error', text: 'Please select a room and upload a video' });
      return;
    }

    try {
      setUploading(true);
      setMessage(null);

      // Read video file as data URL
      const reader = new FileReader();
      reader.onload = async (event) => {
        try {
          const videoData = event.target?.result as string;

          const response = await fetch('/api/analyze-video', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              roomId: selectedRoom,
              buildingId: selectedBuilding,
              videoData: videoData.substring(0, 5000) + '...truncated...', // Limit size for demo
              assessmentNotes: notes,
            }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.error || 'Upload failed');
          }

          setMessage({
            type: 'success',
            text: `Video analyzed successfully! Condition: ${data.analysis.overall_condition}, Score: ${data.analysis.overall_score}/10`,
          });

          // Reset form
          setVideoFile(null);
          setNotes('');
          setSelectedRoom('');

          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            router.push('/');
          }, 2000);
        } catch (error) {
          setMessage({
            type: 'error',
            text: error instanceof Error ? error.message : 'Analysis failed',
          });
        } finally {
          setUploading(false);
        }
      };

      reader.readAsDataURL(videoFile);
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Upload failed',
      });
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Upload Video Assessment</h1>
          <p className="text-slate-600 mt-2">
            Record a video of a room and our AI will analyze its condition
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>New Assessment</CardTitle>
            <CardDescription>Upload a room video for AI analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Building Selection */}
              <div>
                <label className="text-sm font-semibold text-slate-900 block mb-2">
                  Building
                </label>
                <Select value={selectedBuilding} onValueChange={setSelectedBuilding}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a building" />
                  </SelectTrigger>
                  <SelectContent>
                    {buildings.map((building) => (
                      <SelectItem key={building.id} value={building.id}>
                        {building.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Floor Selection */}
              {selectedBuilding && (
                <div>
                  <label className="text-sm font-semibold text-slate-900 block mb-2">
                    Floor
                  </label>
                  <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a floor" />
                    </SelectTrigger>
                    <SelectContent>
                      {floors.map((floor) => (
                        <SelectItem key={floor.id} value={floor.id}>
                          Floor {floor.floor_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Room Selection */}
              {selectedFloor && (
                <div>
                  <label className="text-sm font-semibold text-slate-900 block mb-2">
                    Room
                  </label>
                  <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a room" />
                    </SelectTrigger>
                    <SelectContent>
                      {rooms.map((room) => (
                        <SelectItem key={room.id} value={room.id}>
                          Room {room.room_number}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Video Upload */}
              <div>
                <label className="text-sm font-semibold text-slate-900 block mb-2">
                  Video File (MP4, WebM)
                </label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-slate-400 transition-colors">
                  <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                  <Input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoChange}
                    className="hidden"
                    id="video-input"
                  />
                  <label htmlFor="video-input" className="cursor-pointer">
                    {videoFile ? (
                      <div>
                        <p className="font-semibold text-slate-900">{videoFile.name}</p>
                        <p className="text-sm text-slate-600 mt-1">
                          {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="font-semibold text-slate-900">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-sm text-slate-600 mt-1">
                          MP4, WebM up to 100MB
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-semibold text-slate-900 block mb-2">
                  Inspector Notes (Optional)
                </label>
                <Textarea
                  placeholder="Add any additional observations or notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={4}
                />
              </div>

              {/* Messages */}
              {message && (
                <Alert className={message.type === 'error' ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}>
                  <div className="flex items-start gap-2">
                    {message.type === 'error' ? (
                      <AlertTriangle className="h-4 w-4 text-red-600 mt-0.5" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5" />
                    )}
                    <AlertDescription className={message.type === 'error' ? 'text-red-800' : 'text-green-800'}>
                      {message.text}
                    </AlertDescription>
                  </div>
                </Alert>
              )}

              {/* Submit Button */}
              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={uploading || !selectedRoom || !videoFile}
                  className="flex-1"
                >
                  {uploading ? (
                    <>
                      <Spinner className="mr-2 h-4 w-4" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Analyze Video
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
