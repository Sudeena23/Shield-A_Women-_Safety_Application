import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Users,
  Copy,
  Check,
  Play,
  Square,
  Compass,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { InteractiveMap } from '../components/InteractiveMap';
import { locationService } from '../services/locationService';
import { socket, connectSocket } from '../services/socketService';

export const LiveLocation = ({ guardians = [], currentUser }) => {
  const [isSharing, setIsSharing] = useState(false);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [locationError, setLocationError] = useState(null);
  const [gpsPosition, setGpsPosition] = useState(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setGpsPosition({
          lat,
          lng,
          accuracy: pos.coords.accuracy || 10,
          address: `Live GPS: ${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`,
        });
        setLocationError(null);
      },
      () => {
        setLocationError('Allow location permissions for live GPS tracking.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  useEffect(() => {
    if (!isSharing) {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
      return;
    }

    if (!('geolocation' in navigator)) return;

    connectSocket();

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const accuracy = pos.coords.accuracy || 10;

        setGpsPosition({
          lat,
          lng,
          accuracy,
          address: `Live Stream: ${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`,
        });
        setLocationError(null);

        const userId = currentUser?.id || currentUser?._id;
        if (userId) {
          socket.emit('share-location', {
            userId,
            userName: currentUser?.name || 'User',
            userRole: currentUser?.role || 'user',
            lat,
            lng,
            accuracy,
            timestamp: new Date().toISOString(),
          });

          locationService.saveLocation({ lat, lng, isSharing: true }).catch(() => {});
        }
      },
      (err) => {
        setLocationError(err.message || 'Unable to stream live GPS.');
      },
      { enableHighAccuracy: true, maximumAge: 3000 }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isSharing, currentUser]);

  const mapLat = gpsPosition?.lat ?? 27.7172;
  const mapLng = gpsPosition?.lng ?? 85.324;
  const liveTrackingUrl = gpsPosition
    ? `https://www.google.com/maps?q=${gpsPosition.lat},${gpsPosition.lng}`
    : null;

  const handleToggleSharing = async () => {
    if (!isSharing) {
      setIsSharing(true);
      return;
    }

    setIsSharing(false);
    try {
      await locationService.stopLocation();
    } catch {
      return;
    }
  };

  const copyShareLink = () => {
    if (!liveTrackingUrl) return;
    navigator.clipboard.writeText(liveTrackingUrl);
    setShareLinkCopied(true);
    setTimeout(() => setShareLinkCopied(false), 2500);
  };

  const mapMarkers = gpsPosition
    ? [
        {
          id: 'user-current',
          lat: gpsPosition.lat,
          lng: gpsPosition.lng,
          title: currentUser?.name ? `${currentUser.name}'s Live Location` : 'Your Live Location',
          details: gpsPosition.address,
          status: isSharing ? 'Broadcasting Live' : 'Active GPS',
          isEmergency: isSharing,
        },
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-gradient-to-r from-[#2d180c] via-[#3d2517] to-[#2d180c] text-white rounded-3xl p-6 sm:p-8 border border-[#4a2b18] shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider bg-[#f7f0e6] text-[#814a27] border border-[#eee0ce] px-3 py-1 rounded-full w-fit mb-2">
            <Radio className="w-3.5 h-3.5 animate-pulse text-[#9e6133]" /> Live GPS Tracking
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Live Location Sharing
          </h1>
          <p className="text-xs text-[#eee0ce]/80 mt-1 max-w-xl">
            Share your live GPS position and Google Maps link with your trusted guardians anytime.
          </p>
        </div>

        {liveTrackingUrl && (
          <a
            href={liveTrackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1e1008] hover:bg-[#381b05] text-[#cb9d75] border border-[#522f18] px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors shadow-md shrink-0"
          >
            <ExternalLink className="w-4 h-4" /> Open in Google Maps
          </a>
        )}
      </div>

      {locationError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-2xl text-xs font-semibold flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{locationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-[#2d180c] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#9e6133]" /> Interactive Map
            </h2>

            <InteractiveMap
              lat={mapLat}
              lng={mapLng}
              accuracy={gpsPosition?.accuracy || 15}
              zoom={15}
              title={currentUser?.name ? `${currentUser.name} (You)` : 'You (Live Location)'}
              subtitle={gpsPosition?.address || 'Waiting for GPS lock...'}
              markers={mapMarkers}
              height="440px"
              isEmergency={isSharing}
            />
          </div>

          <div className="bg-[#2d180c] rounded-3xl p-6 text-white shadow-xl border border-[#4a2b18] space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-2xl ${isSharing ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[#4a2b18] text-[#cb9d75]'}`}>
                  <Radio className={`w-5 h-5 ${isSharing ? 'animate-pulse' : ''}`} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Sharing Status</h3>
                  <p className="text-xs text-[#eee0ce]/70 mt-0.5">
                    <strong className={isSharing ? 'text-emerald-400' : 'text-[#cb9d75]'}>
                      {isSharing ? 'LIVE SHARING ACTIVE' : 'Standby'}
                    </strong>
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleSharing}
              className={`w-full py-3.5 px-6 rounded-2xl font-black text-xs tracking-wider uppercase shadow-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isSharing
                  ? 'bg-red-700 hover:bg-red-800 text-white'
                  : 'bg-[#9e6133] hover:bg-[#814a27] text-white'
              }`}
            >
              {isSharing ? (
                <>
                  <Square className="w-4 h-4 fill-white" /> Stop Sharing
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> Start Sharing
                </>
              )}
            </button>

            <div className="bg-[#1e1008] p-3.5 rounded-2xl border border-[#4a2b18] flex items-center justify-between gap-3 text-xs">
              <div className="truncate text-[#cb9d75] font-mono text-[11px]">
                {liveTrackingUrl || 'Waiting for GPS coordinates...'}
              </div>
              <button
                type="button"
                disabled={!liveTrackingUrl}
                onClick={copyShareLink}
                className="bg-[#9e6133] hover:bg-[#814a27] disabled:opacity-50 text-white px-3 py-1.5 rounded-xl shrink-0 flex items-center gap-1.5 font-bold text-xs cursor-pointer disabled:cursor-not-allowed"
              >
                {shareLinkCopied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{shareLinkCopied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-[#eee0ce] shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-[#2d180c] flex items-center gap-2 border-b border-[#f7f0e6] pb-3">
              <Users className="w-4 h-4 text-[#9e6133]" />
              Guardians ({guardians.length})
            </h3>

            {guardians.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#814a27]/70">
                No guardians added yet. Add guardians in the <strong>My Guardians</strong> page.
              </div>
            ) : (
              <div className="space-y-2.5">
                {guardians.map((g) => (
                  <div
                    key={g.id || g._id}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#fdfbf7] border border-[#eee0ce] text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl ${g.avatarBg || 'bg-[#9e6133]'} text-white font-extrabold flex items-center justify-center text-xs shrink-0`}>
                        {g.name?.charAt(0) || 'G'}
                      </div>
                      <div>
                        <span className="font-extrabold text-[#2d180c] block">{g.name}</span>
                        <span className="text-[#814a27]/70 text-[10px]">{g.relationship} • {g.phone}</span>
                      </div>
                    </div>

                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      isSharing ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-[#f7f0e6] text-[#814a27]'
                    }`}>
                      {isSharing ? 'Active' : 'Standby'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
