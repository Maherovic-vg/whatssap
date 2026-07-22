'use client';

import { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, MessageCircle, QrCode, LogOut, CheckCircle2, User as UserIcon, Send } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function WhatsAppPage() {
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('DISCONNECTED');
  const [qrCode, setQrCode] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [activeConvId, setActiveConvId] = useState(null);
  const messagesEndRef = useRef(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/whatsapp/status');
      if (res.ok) {
        const data = await res.json();
        setStatus(data.status);
        setQrCode(data.qrCode);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/whatsapp/messages');
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchStatus();
    
    // Polling logic
    const intervalId = setInterval(() => {
      fetchStatus();
      if (status === 'CONNECTED') {
        fetchMessages();
      }
    }, 3000);

    return () => clearInterval(intervalId);
  }, [status]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeConvId, conversations]);

  const handleConnect = async () => {
    setIsConnecting(true);
    try {
      const res = await fetch('/api/whatsapp/connect', { method: 'POST' });
      if (res.ok) {
        toast.info("Initializing connection... Please wait for QR code.");
        setStatus('QR_READY');
      } else {
        toast.error("Failed to start connection");
      }
    } catch (error) {
      toast.error("Error starting connection");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      const res = await fetch('/api/whatsapp/disconnect', { method: 'POST' });
      if (res.ok) {
        toast.success("Disconnected successfully");
        setStatus('DISCONNECTED');
        setQrCode(null);
        setActiveConvId(null);
      } else {
        toast.error("Failed to disconnect");
      }
    } catch (error) {
      toast.error("Error disconnecting");
    }
  };

  const formatPhone = (phone) => {
    if (!phone) return '';
    const cleanPhone = phone.split(':')[0].split('@')[0];
    if (cleanPhone.length > 14) return `Hidden by WhatsApp`;
    return cleanPhone.startsWith('+') ? cleanPhone : `+${cleanPhone}`;
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-3" />
      </div>
    );
  }

  const activeConv = conversations.find(c => c.id === activeConvId);

  return (
    <div className="absolute inset-0 flex flex-col bg-white overflow-hidden z-20">
      {/* Top Header */}
      <div className="p-4 lg:p-6 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0 z-10 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-brand-3" />
            WhatsApp Integration
          </h1>
          <p className="text-gray-500 mt-1 hidden sm:block">Connect your WhatsApp to let the AI respond to customers automatically.</p>
        </div>
        {status === 'CONNECTED' && (
          <Button 
            onClick={handleDisconnect}
            variant="outline"
            className="text-red-600 border-red-200 hover:bg-red-50 flex-shrink-0"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Disconnect
          </Button>
        )}
      </div>

      {status !== 'CONNECTED' ? (
        <div className="flex-1 overflow-y-auto p-4 flex items-center justify-center bg-gray-50">
          <div className="bg-white rounded-2xl p-10 shadow-sm border border-gray-200 text-center max-w-lg w-full">
            <div className="w-16 h-16 bg-brand-1/10 text-brand-3 rounded-full flex items-center justify-center mx-auto mb-6">
              <QrCode className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Connect WhatsApp Web</h2>
            <p className="text-gray-500 mb-8 text-sm leading-relaxed">
              Scan the QR code below using the WhatsApp app on your phone. Go to <b>Settings &gt; Linked Devices</b> and tap "Link a Device".
            </p>
            
            {status === 'QR_READY' && qrCode ? (
              <div className="flex justify-center mb-6">
                <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm">
                  <QRCodeSVG value={qrCode} size={256} />
                </div>
              </div>
            ) : (
              <Button 
                onClick={handleConnect}
                disabled={isConnecting || status === 'QR_READY'}
                className="bg-brand-3 hover:bg-brand-4 shadow-md rounded-xl px-8 w-full py-6 text-lg"
              >
                {(isConnecting || status === 'QR_READY') ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Generating QR Code...
                  </>
                ) : (
                  "Link Device"
                )}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 bg-gray-50">
          {/* Status Banner */}
          <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 p-3 flex items-center justify-center gap-3 flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <div className="flex items-center gap-2">
              <p className="font-semibold text-sm">WhatsApp Connected & Listening!</p>
              <p className="text-xs text-emerald-700/80 hidden sm:block">AI auto-replies will be active soon.</p>
            </div>
          </div>

          {/* Split Pane */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            
            {/* Sidebar List */}
            <div className="w-[320px] flex-shrink-0 flex flex-col border-r border-gray-200 bg-white">
              <div className="p-4 border-b border-gray-100 flex-shrink-0">
                <h2 className="font-semibold text-gray-900">Chats</h2>
              </div>
              
              <div className="flex-1 overflow-y-auto custom-scrollbar">
                {conversations.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    <MessageCircle className="w-8 h-8 mx-auto text-gray-300 mb-3" />
                    <p className="text-sm">No messages yet.</p>
                  </div>
                ) : (
                  conversations.map((conv) => {
                    const lastMessage = conv.messages[conv.messages.length - 1];
                    const isActive = conv.id === activeConvId;
                    return (
                      <div 
                        key={conv.id} 
                        onClick={() => setActiveConvId(conv.id)}
                        className={cn(
                          "p-4 cursor-pointer transition-colors flex items-start gap-3 border-b border-gray-50",
                          isActive ? "bg-brand-1/10 border-l-4 border-l-brand-3" : "hover:bg-gray-50 border-l-4 border-l-transparent"
                        )}
                      >
                        <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0 flex items-center justify-center overflow-hidden border border-gray-100">
                          {conv.profilePicUrl ? (
                            <img src={conv.profilePicUrl} alt={conv.pushName} className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon className="w-6 h-6 text-gray-400" />
                          )}
                        </div>
                        <div className="flex-grow min-w-0">
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="font-medium text-gray-900 truncate pr-2 text-sm">
                              {conv.pushName || formatPhone(conv.customerPhone)}
                            </h3>
                            <span className="text-[10px] text-gray-500 flex-shrink-0 whitespace-nowrap">
                              {lastMessage ? formatDistanceToNow(new Date(lastMessage.timestamp), { addSuffix: true }) : ''}
                            </span>
                          </div>
                          <p className="text-[11px] text-brand-3 mb-1">{formatPhone(conv.customerPhone)}</p>
                          {lastMessage && (
                            <p className="text-xs text-gray-500 truncate">
                              {lastMessage.role === 'assistant' ? (
                                <span className="font-medium text-brand-3 mr-1">Bot:</span>
                              ) : null}
                              {lastMessage.body}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-white relative">
              {activeConv ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3 flex-shrink-0 z-10 shadow-sm">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden border border-gray-200">
                      {activeConv.profilePicUrl ? (
                        <img src={activeConv.profilePicUrl} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <UserIcon className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <h2 className="font-semibold text-gray-900 text-sm">
                        {activeConv.pushName || formatPhone(activeConv.customerPhone)}
                      </h2>
                      <p className="text-xs text-gray-500">{formatPhone(activeConv.customerPhone)}</p>
                    </div>
                  </div>

                  {/* Chat Messages */}
                  <div className="flex-1 overflow-y-auto p-4 bg-[#E5DDD5]/40 space-y-4">
                    <div className="text-center text-xs text-gray-400 my-4 uppercase tracking-wider font-medium">
                      Conversation Started
                    </div>
                    {activeConv.messages.map((msg) => {
                      const isBot = msg.role === 'assistant';
                      return (
                        <div key={msg.id} className={cn("flex", isBot ? "justify-end" : "justify-start")}>
                          <div className={cn(
                            "max-w-[75%] rounded-2xl px-4 py-2 shadow-sm text-sm relative",
                            isBot ? "bg-brand-3 text-white rounded-br-none" : "bg-white text-gray-800 rounded-bl-none border border-gray-100"
                          )}>
                            <p className="whitespace-pre-wrap leading-relaxed">{msg.body}</p>
                            <span className={cn(
                              "text-[10px] mt-1 block text-right font-medium",
                              isBot ? "text-white/70" : "text-gray-400"
                            )}>
                              {format(new Date(msg.timestamp), 'HH:mm')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} className="h-4" />
                  </div>

                  {/* Input Area */}
                  <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center gap-3 flex-shrink-0">
                    <div className="flex-1 bg-white border border-gray-300 rounded-full px-5 py-3 text-sm text-gray-400 cursor-not-allowed shadow-inner">
                      The AI will respond to this automatically...
                    </div>
                    <Button disabled className="rounded-full w-12 h-12 p-0 bg-brand-3 opacity-50 shadow-md">
                      <Send className="w-5 h-5" />
                    </Button>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
                  <MessageCircle className="w-20 h-20 mb-4 text-gray-300 drop-shadow-sm" />
                  <p className="font-medium text-gray-500 text-lg">WhatsApp Inbox</p>
                  <p className="text-sm mt-1">Select a conversation from the sidebar to view the full chat history.</p>
                </div>
              )}
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
