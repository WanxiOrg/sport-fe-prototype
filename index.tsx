import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
    Smartphone, 
    Monitor, 
    Wifi, 
    Bluetooth, 
    Activity, 
    User, 
    Settings, 
    LogOut, 
    Plus, 
    Minus, 
    Power, 
    RefreshCw,
    CheckCircle,
    XCircle,
    Menu,
    Database,
    Send,
    Trophy,
    Users,
    Filter,
    Calendar,
    Edit,
    Trash2,
    Save,
    X,
    ChevronRight,
    List,
    PlusCircle,
    Search,
    MapPin,
    Layout,
    Maximize2,
    BarChart3,
    Play,
    Square,
    Clock,
    Lock,
    ChevronLeft,
    AlertTriangle
} from 'lucide-react';

// --- Types & Mock Data ---

type DeviceStatus = 'offline' | 'online' | 'bound' | 'submitted';

interface Device {
    id: string;
    name: string;
    mac: string;
    status: DeviceStatus;
    battery: number;
    count: number;
    athleteId?: string;
    projectId?: string;
    lastUpdate: number;
}

interface Event {
    id: string;
    name: string;
    date: string;
    location: string;
    status: 'upcoming' | 'active' | 'completed';
    description?: string;
}

interface Athlete {
    id: string;
    name: string;
    org: string;
    eventId: string;
    gender?: 'M' | 'F';
    bib?: string; // 号码布
}

interface LogEntry {
    id: number;
    timestamp: string;
    source: 'Android' | 'STM32' | 'Server' | 'Admin';
    type: 'BLE' | 'WS' | 'API' | 'DB';
    message: string;
    payload?: any;
}

// Initial Data
const INITIAL_EVENTS: Event[] = [
    { id: 'e1', name: '2024 春季田径运动会', date: '2024-03-15', location: '市体育中心', status: 'active', description: '年度全市大型综合运动会，包含短跑、跳远等项目。' },
    { id: 'e2', name: '第十届高校联赛', date: '2024-05-20', location: '大学城体育馆', status: 'upcoming', description: '高校联合举办，选拔优秀大学生运动员。' }
];

const INITIAL_ATHLETES: Athlete[] = [
    { id: 'a1', name: '张三', org: '先锋队', eventId: 'e1', gender: 'M', bib: '101' },
    { id: 'a2', name: '李四', org: '猛虎队', eventId: 'e1', gender: 'M', bib: '102' },
    { id: 'a3', name: '王五', org: '闪电队', eventId: 'e1', gender: 'F', bib: '103' },
    { id: 'a4', name: '赵六', org: '先锋队', eventId: 'e1', gender: 'F', bib: '104' },
    { id: 'a5', name: '钱七', org: '雄鹰队', eventId: 'e2', gender: 'M', bib: '201' },
    { id: 'a6', name: '孙八', org: '猛虎队', eventId: 'e2', gender: 'F', bib: '202' },
    { id: 'a7', name: '周九', org: '闪电队', eventId: 'e1', gender: 'M', bib: '105' },
    { id: 'a8', name: '吴十', org: '雄鹰队', eventId: 'e1', gender: 'F', bib: '106' },
];

// Generate 100 Devices
const generateMockDevices = (count: number, athletes: Athlete[]): Device[] => {
    return Array.from({ length: count }, (_, i) => {
        const id = `d${i + 1}`;
        const rand = Math.random();
        
        // Status distribution: 10% offline, 40% online (unbound), 50% bound
        let status: DeviceStatus = 'online';
        if (rand < 0.1) status = 'offline';
        else if (rand > 0.6) status = 'bound';

        const battery = Math.floor(Math.random() * 80) + 20; // 20-100%
        let athleteId: string | undefined;
        let countVal = 0;

        if (status === 'bound' && athletes.length > 0) {
            // Pick random athlete from active event (e1)
            const activeAthletes = athletes.filter(a => a.eventId === 'e1');
            if (activeAthletes.length > 0) {
                const randomAthlete = activeAthletes[Math.floor(Math.random() * activeAthletes.length)];
                athleteId = randomAthlete.id;
                countVal = Math.floor(Math.random() * 1000);
            } else {
                status = 'online';
            }
        }

        return {
            id,
            name: `设备 #${String(i + 1).padStart(3, '0')}`,
            mac: `XX:XX:${String(i + 1).padStart(2, '0')}`,
            status,
            battery,
            count: countVal,
            athleteId,
            lastUpdate: Date.now()
        };
    });
};

// --- Components ---

const LogViewer = ({ logs }: { logs: LogEntry[] }) => {
    const endRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    return (
        <div className="flex flex-col h-full bg-slate-900 text-slate-200 text-xs font-mono rounded-lg overflow-hidden border border-slate-700 shadow-xl">
            <div className="bg-slate-800 px-3 py-2 border-b border-slate-700 flex justify-between items-center shrink-0">
                <span className="font-semibold flex items-center gap-2"><Activity size={14}/> 系统日志 / 网络流量</span>
                <span className="bg-slate-700 px-2 py-0.5 rounded text-[10px]">{logs.length} 事件</span>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 min-h-0">
                {logs.map((log) => (
                    <div key={log.id} className="group hover:bg-slate-800 p-1 rounded transition-colors">
                        <div className="flex gap-2 opacity-70 mb-0.5">
                            <span className="text-blue-400">[{log.timestamp}]</span>
                            <span className={`font-bold ${
                                log.source === 'Android' ? 'text-green-400' :
                                log.source === 'Admin' ? 'text-purple-400' :
                                log.source === 'STM32' ? 'text-yellow-400' : 'text-cyan-400'
                            }`}>{log.source}</span>
                            <span className="bg-slate-700 px-1 rounded text-[10px] flex items-center">{log.type}</span>
                        </div>
                        <div className="pl-2 border-l-2 border-slate-600 text-slate-300 break-words">
                            {log.message}
                            {log.payload && (
                                <pre className="mt-1 text-[10px] bg-black/30 p-1 rounded overflow-x-auto text-orange-300">
                                    {JSON.stringify(log.payload, null, 2)}
                                </pre>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={endRef} />
            </div>
        </div>
    );
};

const AndroidSimulator = ({ 
    devices, 
    athletes,
    events,
    onScan, 
    onBind, 
    onUnbind, 
    onSimulateHardware,
    onUpdateEventStatus
}: { 
    devices: Device[], 
    athletes: Athlete[],
    events: Event[],
    onScan: () => void, 
    onBind: (deviceId: string, athleteId: string) => void, 
    onUnbind: (deviceId: string) => void,
    onSimulateHardware: (deviceId: string, action: 'inc' | 'dec' | 'submit' | 'reset') => void,
    onUpdateEventStatus: (eventId: string, status: 'active' | 'completed') => void
}) => {
    const [activeTab, setActiveTab] = useState<'devices' | 'events' | 'me'>('devices');
    const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
    const [scanLoading, setScanLoading] = useState(false);
    const [bindModalOpen, setBindModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Navigation State for Events Tab
    const [viewEventId, setViewEventId] = useState<string | null>(null);
    
    // Countdown State
    const [countdown, setCountdown] = useState<number | null>(null);

    // Derived active and upcoming events for selection (including upcoming now)
    const availableEvents = events.filter(e => e.status === 'active' || e.status === 'upcoming');

    // Initialize with first available event
    const [filterEventId, setFilterEventId] = useState<string>(() => {
        const active = events.filter(e => e.status === 'active');
        if (active.length > 0) return active[0].id;
        const upcoming = events.filter(e => e.status === 'upcoming');
        if (upcoming.length > 0) return upcoming[0].id;
        return '';
    });

    // Ensure filterEventId is valid when events change
    useEffect(() => {
        const available = events.filter(e => e.status === 'active' || e.status === 'upcoming');
        const currentExists = available.some(e => e.id === filterEventId);
        if (!currentExists) {
            if (available.length > 0) {
                setFilterEventId(available[0].id);
            } else {
                setFilterEventId('');
            }
        }
    }, [events, filterEventId]);

    const handleStartEvent = (e: React.MouseEvent, eventId: string) => {
        e.stopPropagation();
        // Start countdown
        setCountdown(3);
        let count = 3;
        const timer = setInterval(() => {
            count--;
            if (count > 0) {
                setCountdown(count);
            } else {
                clearInterval(timer);
                setCountdown(null); // Hide overlay
                onUpdateEventStatus(eventId, 'active');
            }
        }, 1000);
    };

    const handleEndEvent = (e: React.MouseEvent, eventId: string) => {
        e.stopPropagation();
        if (confirm('确定要结束这场比赛吗？结束将停止所有计分。')) {
             onUpdateEventStatus(eventId, 'completed');
        }
    };

    // Filter devices based on selected event
    const filteredDevices = devices.filter(d => {
        if (!filterEventId) return d.status === 'online'; // Fallback to show online if no event
        
        const selectedEvent = events.find(e => e.id === filterEventId);
        const isEventActive = selectedEvent?.status === 'active';

        // If event is active, HIDE online devices. Only show bound devices for this event.
        if (isEventActive) {
             if (d.status === 'bound' && d.athleteId) {
                const athlete = athletes.find(a => a.id === d.athleteId);
                return athlete && athlete.eventId === filterEventId;
            }
            return false;
        }

        // For upcoming events: Show online (for binding) AND bound (already bound)
        if (d.status === 'online') return true;
        
        // Show bound devices only if they belong to the selected event
        if (d.status === 'bound' && d.athleteId) {
            const athlete = athletes.find(a => a.id === d.athleteId);
            return athlete && athlete.eventId === filterEventId;
        }
        
        return false;
    });

    // Only show athletes from filtered event for binding
    const bindableAthletes = athletes.filter(a => {
        // Strict filter by selected event
        if (!filterEventId || a.eventId !== filterEventId) {
            return false;
        }

        // Existing search logic
        const searchLower = searchTerm.toLowerCase();
        return a.name.toLowerCase().includes(searchLower) || a.org.toLowerCase().includes(searchLower);
    });

    const handleScan = () => {
        setScanLoading(true);
        onScan();
        setTimeout(() => setScanLoading(false), 1500);
    };

    const handleBindClick = (dId: string) => {
        setSelectedDevice(dId);
        setBindModalOpen(true);
    };

    const handleConfirmBind = (athleteId: string) => {
        if (selectedDevice) {
            onBind(selectedDevice, athleteId);
            setBindModalOpen(false);
        }
    };

    const getStatusText = (status: DeviceStatus) => {
        switch(status) {
            case 'online': return '在线';
            case 'offline': return '离线';
            case 'bound': return '已绑定';
            case 'submitted': return '已提交';
            default: return status;
        }
    };

    // Helper to check if device is locked for counting (bound to an inactive event)
    const isDeviceLocked = (device: Device) => {
        if (device.status !== 'bound' || !device.athleteId) return false;
        const athlete = athletes.find(a => a.id === device.athleteId);
        if (!athlete) return false;
        const event = events.find(e => e.id === athlete.eventId);
        return event && event.status !== 'active';
    };

    const renderContent = () => {
        if (activeTab === 'devices') {
            return (
                <>
                    <div className="mb-4 flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                            <h2 className="text-gray-700 font-semibold text-sm">设备列表 ({filteredDevices.length})</h2>
                            <button 
                                onClick={handleScan}
                                className={`p-2 rounded-full bg-blue-100 text-blue-600 transition-all ${scanLoading ? 'animate-spin' : 'hover:bg-blue-200'}`}
                            >
                                <RefreshCw size={16} />
                            </button>
                        </div>
                        
                        {/* Event Filter Dropdown */}
                        <div className="relative">
                            <Filter size={14} className="absolute left-3 top-3 text-gray-500" />
                            <select 
                                className="w-full pl-8 pr-3 py-2 rounded-lg border border-gray-300 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-400"
                                value={filterEventId}
                                onChange={(e) => setFilterEventId(e.target.value)}
                                disabled={availableEvents.length === 0}
                            >
                                {availableEvents.length === 0 ? (
                                    <option value="">暂无可用赛事</option>
                                ) : (
                                    availableEvents.map(e => (
                                        <option key={e.id} value={e.id}>
                                            {e.name} ({e.status === 'active' ? '进行中' : '未开始'})
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {filteredDevices.map(d => {
                            const isLocked = isDeviceLocked(d);
                            // Determine if unbinding is locked (only when event is active)
                            const athlete = athletes.find(a => a.id === d.athleteId);
                            const event = athlete ? events.find(e => e.id === athlete.eventId) : null;
                            const isRaceActive = event?.status === 'active';

                            return (
                                <div key={d.id} className={`bg-white p-3 rounded-xl shadow-sm border-l-4 ${
                                    d.status === 'bound' ? 'border-green-500' : 
                                    d.status === 'online' ? 'border-blue-400' : 'border-gray-300'
                                } transition-all relative`}>
                                    {/* Lock Overlay for inactive events (counting lock) */}
                                    {isLocked && (
                                        <div className="absolute top-2 right-2 text-gray-400" title="比赛未开始或已结束，无法计分">
                                            <Lock size={14} />
                                        </div>
                                    )}

                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="font-bold text-gray-800">{d.name}</div>
                                            <div className="text-xs text-gray-500 flex items-center gap-1">
                                                <Bluetooth size={10} /> {d.mac}
                                            </div>
                                        </div>
                                        <div className={`text-xs px-2 py-1 rounded-full ${
                                            d.status === 'bound' ? 'bg-green-100 text-green-700' :
                                            d.status === 'online' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'
                                        }`}>
                                            {getStatusText(d.status)}
                                        </div>
                                    </div>

                                    {d.status === 'bound' && d.athleteId ? (
                                        <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs text-gray-500">运动员</span>
                                                <span className="text-sm font-medium text-gray-800">
                                                    {athletes.find(a => a.id === d.athleteId)?.name || 'Unknown'}
                                                </span>
                                            </div>
                                            <div className={`flex justify-between items-center bg-gray-800 text-white p-2 rounded-lg mb-2 ${isLocked ? 'opacity-60' : ''}`}>
                                                <span className="text-xs uppercase opacity-70">当前计数</span>
                                                <span className="text-2xl font-mono font-bold text-green-400 flex items-center gap-2">
                                                    {isLocked && <Lock size={16} className="text-yellow-400" />}
                                                    {d.count}
                                                </span>
                                            </div>
                                            
                                            {/* Single App Unbind Button with Lock Logic */}
                                            <div className="mt-2">
                                                 <button 
                                                    onClick={() => onUnbind(d.id)}
                                                    disabled={isRaceActive}
                                                    className={`w-full p-2 rounded flex justify-center items-center gap-2 transition-colors ${
                                                        isRaceActive 
                                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-transparent' 
                                                        : 'bg-white border border-gray-200 text-red-600 hover:bg-red-50 shadow-sm'
                                                    }`}>
                                                    <LogOut size={14} /> 
                                                    <span className="text-xs font-medium">
                                                        {isRaceActive ? '比赛进行中 (锁定解绑)' : 'App 解绑'}
                                                    </span>
                                                </button>
                                            </div>
                                            {isLocked && <div className="text-[10px] text-red-400 text-center mt-2">赛事非进行中，计数已暂停</div>}
                                        </div>
                                    ) : (
                                        d.status === 'online' && (
                                            <button 
                                                onClick={() => handleBindClick(d.id)}
                                                disabled={!filterEventId}
                                                className={`w-full py-2 text-white rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2 ${
                                                    filterEventId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-400 cursor-not-allowed'
                                                }`}
                                            >
                                                <User size={14} /> 绑定运动员
                                            </button>
                                        )
                                    )}
                                </div>
                            );
                        })}
                        {filteredDevices.length === 0 && (
                             <div className="text-center py-8 text-gray-400 text-sm bg-white rounded-xl">
                                 {filterEventId && events.find(e => e.id === filterEventId)?.status === 'active' ? '比赛进行中，仅显示已绑定设备' : '未找到设备'}
                             </div>
                        )}
                    </div>
                </>
            );
        } else if (activeTab === 'events') {
            if (viewEventId) {
                // Event Detail View
                const detailEvent = events.find(e => e.id === viewEventId);
                if (!detailEvent) return <div onClick={() => setViewEventId(null)}>Error</div>;
                
                const detailAthletes = athletes.filter(a => a.eventId === viewEventId);
                
                return (
                    <div className="space-y-4 h-full flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                            <button onClick={() => setViewEventId(null)} className="p-1 hover:bg-gray-200 rounded-full text-gray-600">
                                <ChevronLeft size={20} />
                            </button>
                            <h2 className="text-gray-800 font-bold text-lg">赛事详情</h2>
                        </div>
                        
                        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-xl font-bold text-gray-800 mb-2">{detailEvent.name}</h3>
                            <div className="space-y-2 text-xs text-gray-500 mb-4">
                                <div className="flex items-center gap-2"><Calendar size={14} /> {detailEvent.date}</div>
                                <div className="flex items-center gap-2"><MapPin size={14} /> {detailEvent.location}</div>
                                <div className={`flex items-center gap-2 font-bold ${
                                    detailEvent.status === 'active' ? 'text-green-600' : 
                                    detailEvent.status === 'upcoming' ? 'text-blue-600' : 'text-gray-500'
                                }`}>
                                    <Activity size={14} /> 
                                    {detailEvent.status === 'active' ? '正在进行' : detailEvent.status === 'upcoming' ? '未开始' : '已结束'}
                                </div>
                            </div>

                            {/* Control Buttons */}
                            {detailEvent.status === 'upcoming' && (
                                <button 
                                    onClick={(e) => handleStartEvent(e, detailEvent.id)}
                                    className="w-full py-3 bg-green-600 text-white rounded-xl font-bold shadow-lg shadow-green-600/30 flex items-center justify-center gap-2 hover:bg-green-700 transition-all active:scale-95"
                                >
                                    <Play size={18} fill="currentColor" /> 开始比赛
                                </button>
                            )}
                            {detailEvent.status === 'active' && (
                                <button 
                                    onClick={(e) => handleEndEvent(e, detailEvent.id)}
                                    className="w-full py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-600/30 flex items-center justify-center gap-2 hover:bg-red-700 transition-all active:scale-95"
                                >
                                    <Square size={18} fill="currentColor" /> 结束比赛
                                </button>
                            )}
                             {detailEvent.status === 'completed' && (
                                <div className="w-full py-3 bg-gray-100 text-gray-400 rounded-xl font-bold text-center border border-gray-200 flex justify-center items-center gap-2">
                                    <CheckCircle size={18} /> 比赛已完结
                                </div>
                            )}
                        </div>

                        <div className="flex-1 overflow-hidden flex flex-col">
                            <h4 className="font-bold text-gray-700 mb-2 px-1">运动员名单 ({detailAthletes.length})</h4>
                            <div className="flex-1 overflow-y-auto bg-white rounded-xl border border-gray-100 shadow-sm p-2 space-y-2">
                                {detailAthletes.map(a => (
                                    <div key={a.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg border border-transparent hover:border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-xs font-mono font-bold text-gray-500">
                                                {a.bib || '#'}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-800 text-sm">{a.name}</div>
                                                <div className="text-[10px] text-gray-400">{a.org}</div>
                                            </div>
                                        </div>
                                        <div className="text-[10px] bg-gray-100 px-2 py-1 rounded text-gray-500">
                                            {a.gender === 'M' ? '男' : '女'}
                                        </div>
                                    </div>
                                ))}
                                {detailAthletes.length === 0 && <div className="text-center py-4 text-gray-400 text-xs">暂无运动员</div>}
                            </div>
                        </div>
                    </div>
                );
            }

            // Event List View
            return (
                <div className="space-y-4 pb-4">
                    <h2 className="text-gray-700 font-semibold text-sm px-1">我的赛事任务</h2>
                    {events.map(e => (
                         <div key={e.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="font-bold text-gray-800 text-base">{e.name}</h3>
                                <span className={`px-2 py-0.5 text-[10px] rounded-full ${
                                    e.status === 'active' ? 'bg-green-100 text-green-600' :
                                    e.status === 'upcoming' ? 'bg-blue-50 text-blue-500' : 'bg-gray-100 text-gray-500'
                                }`}>
                                    {e.status === 'active' ? '进行中' : e.status === 'upcoming' ? '未开始' : '已结束'}
                                </span>
                            </div>
                            <div className="text-xs text-gray-500 space-y-2 mb-3">
                                <div className="flex items-center gap-1.5">
                                    <Calendar size={14} className="text-blue-400" /> 
                                    <span>{e.date}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <MapPin size={14} className="text-red-400" /> 
                                    <span>{e.location}</span>
                                </div>
                            </div>
                            <p className="text-xs text-gray-400 line-clamp-2 mb-3 bg-gray-50 p-2 rounded">
                                {e.description || "暂无描述"}
                            </p>
                            <button 
                                onClick={() => setViewEventId(e.id)}
                                className="w-full py-2 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-colors">
                                查看详情 / 控制比赛
                            </button>
                        </div>
                    ))}
                </div>
            );
        } else {
            return (
                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                    <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                        <User size={40} className="text-gray-400" />
                    </div>
                    <h3 className="font-bold text-gray-600 mb-1">裁判员</h3>
                    <p className="text-sm mb-8">ID: REF-001</p>
                    <button className="px-6 py-2 bg-white border border-gray-300 rounded-full text-sm text-gray-600 shadow-sm">
                        退出登录
                    </button>
                </div>
            );
        }
    };

    return (
        <div className="w-[360px] h-[700px] bg-slate-900 rounded-[40px] border-8 border-slate-800 shadow-2xl overflow-hidden flex flex-col relative mx-auto">
            {/* Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-xl z-20"></div>
            
            {/* Status Bar */}
            <div className="h-8 bg-slate-900 flex justify-between items-center px-6 text-white text-xs pt-2 z-10">
                <span>9:41</span>
                <div className="flex gap-1">
                    <Wifi size={12} />
                    <div className="w-4 h-2.5 border border-white rounded-sm relative">
                        <div className="absolute inset-0.5 bg-white w-[80%]"></div>
                    </div>
                </div>
            </div>

            {/* Countdown Overlay */}
            {countdown !== null && (
                <div className="absolute inset-0 z-50 bg-black/90 flex items-center justify-center animate-in fade-in duration-200">
                    <div className="text-9xl font-black text-white animate-bounce drop-shadow-[0_0_15px_rgba(255,255,255,0.8)] font-mono">
                        {countdown}
                    </div>
                </div>
            )}

            {/* App Content */}
            <div className="flex-1 bg-gray-50 flex flex-col overflow-hidden relative">
                {/* App Header */}
                <div className="bg-blue-600 text-white p-4 pt-6 shadow-md shrink-0 transition-all">
                    <div className="flex justify-between items-center">
                        <h1 className="text-lg font-bold flex items-center gap-2">
                            {activeTab === 'devices' && <><Smartphone size={20} /> 裁判端 App</>}
                            {activeTab === 'events' && <><Trophy size={20} /> 赛事列表</>}
                            {activeTab === 'me' && <><User size={20} /> 个人中心</>}
                        </h1>
                        <Settings size={18} />
                    </div>
                    {activeTab === 'devices' && (
                        <div className="mt-4 flex gap-4 text-sm opacity-90">
                            <div className="border-b-2 border-white pb-1 font-medium">设备管理</div>
                            <div className="pb-1 opacity-70">历史记录</div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-4 bg-gray-100 scroll-smooth">
                    {renderContent()}
                </div>

                {/* Android Bottom Nav */}
                <div className="h-16 bg-white border-t border-gray-200 flex justify-around items-center text-gray-400 shrink-0 z-10">
                    <button onClick={() => { setActiveTab('devices'); setViewEventId(null); }} className={`flex flex-col items-center gap-1 ${activeTab === 'devices' ? 'text-blue-600' : 'hover:text-gray-600'} transition-colors`}>
                        <Smartphone size={20} />
                        <span className="text-[10px]">设备</span>
                    </button>
                    <button onClick={() => { setActiveTab('events'); setViewEventId(null); }} className={`flex flex-col items-center gap-1 ${activeTab === 'events' ? 'text-blue-600' : 'hover:text-gray-600'} transition-colors`}>
                        <Trophy size={20} />
                        <span className="text-[10px]">赛事</span>
                    </button>
                    <button onClick={() => { setActiveTab('me'); setViewEventId(null); }} className={`flex flex-col items-center gap-1 ${activeTab === 'me' ? 'text-blue-600' : 'hover:text-gray-600'} transition-colors`}>
                        <User size={20} />
                        <span className="text-[10px]">我的</span>
                    </button>
                </div>
            </div>

            {/* Bind Modal */}
            {bindModalOpen && (
                <div className="absolute inset-0 bg-black/50 z-30 flex items-end animate-in slide-in-from-bottom-10 fade-in">
                    <div className="bg-white w-full h-[80%] rounded-t-2xl p-4 flex flex-col">
                        <div className="flex justify-between items-center mb-4 shrink-0">
                            <h3 className="font-bold text-gray-800">
                                选择运动员 
                                {filterEventId && events.find(e => e.id === filterEventId) && 
                                    <span className="ml-2 text-xs font-normal text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                                        {events.find(e => e.id === filterEventId)?.name}
                                    </span>
                                }
                            </h3>
                            <button onClick={() => setBindModalOpen(false)}><XCircle size={20} className="text-gray-400" /></button>
                        </div>
                        <div className="relative mb-3 shrink-0">
                             <Search size={16} className="absolute left-3 top-3 text-gray-400" />
                             <input 
                                type="text" 
                                placeholder="搜索姓名或单位..." 
                                className="w-full pl-9 pr-3 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                             />
                        </div>
                        <div className="space-y-2 flex-1 overflow-y-auto">
                            {bindableAthletes.map(a => (
                                <button 
                                    key={a.id}
                                    onClick={() => handleConfirmBind(a.id)}
                                    className="w-full p-3 text-left rounded-lg border border-gray-200 hover:bg-blue-50 hover:border-blue-300 flex justify-between items-center group"
                                >
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-gray-800">{a.name}</span>
                                            <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 rounded text-gray-500">{a.bib}</span>
                                        </div>
                                        <div className="text-xs text-gray-500">{a.org}</div>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-500" />
                                </button>
                            ))}
                            {bindableAthletes.length === 0 && (
                                <div className="text-center py-8 text-gray-400 text-sm">
                                    {filterEventId ? '该赛事下未找到匹配运动员' : '请先选择赛事'}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const BigScreenView = ({ 
    events, 
    athletes, 
    devices 
}: { 
    events: Event[], 
    athletes: Athlete[], 
    devices: Device[] 
}) => {
    const [selectedEventId, setSelectedEventId] = useState<string | null>(events.length > 0 ? events[0].id : null);

    const selectedEvent = events.find(e => e.id === selectedEventId);
    
    // Get athletes for this event and attach real-time data
    const leaderboardData = athletes
        .filter(a => a.eventId === selectedEventId)
        .map(athlete => {
            const device = devices.find(d => d.athleteId === athlete.id);
            return {
                ...athlete,
                score: device ? device.count : 0,
                deviceId: device?.id,
                deviceStatus: device?.status || 'offline'
            };
        })
        .sort((a, b) => b.score - a.score); // Sort by score descending

    return (
        <div className="flex h-full bg-slate-900 text-white overflow-hidden">
            {/* Sidebar: Event Switcher */}
            <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <h2 className="text-xl font-bold flex items-center gap-2 text-blue-500">
                        <BarChart3 size={24} />
                        <span>赛事大屏</span>
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {events.map(e => (
                        <button
                            key={e.id}
                            onClick={() => setSelectedEventId(e.id)}
                            className={`w-full text-left p-4 rounded-lg transition-all ${
                                selectedEventId === e.id 
                                ? 'bg-blue-900/30 border border-blue-500/50 text-blue-400' 
                                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                            }`}
                        >
                            <div className="font-bold truncate">{e.name}</div>
                            <div className="text-xs mt-1 opacity-60 flex justify-between">
                                <span>{e.status === 'active' ? '进行中' : '非活跃'}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col p-8 relative bg-gradient-to-br from-slate-900 to-slate-950">
                {selectedEvent ? (
                    <>
                        {/* Header */}
                        <div className="flex justify-between items-end mb-8 border-b border-slate-800 pb-6">
                            <div>
                                <h1 className="text-4xl font-black tracking-tight text-white mb-2 drop-shadow-lg">
                                    {selectedEvent.name}
                                </h1>
                                <div className="flex gap-6 text-slate-400">
                                    <span className="flex items-center gap-2 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
                                        <Calendar size={16} /> {selectedEvent.date}
                                    </span>
                                    <span className="flex items-center gap-2 bg-slate-800/50 px-3 py-1 rounded-full border border-slate-700/50">
                                        <MapPin size={16} /> {selectedEvent.location}
                                    </span>
                                    <span className={`flex items-center gap-2 px-3 py-1 rounded-full border ${selectedEvent.status === 'active' ? 'bg-green-900/20 text-green-400 border-green-800/30' : 'bg-slate-800/50 text-slate-400 border-slate-700/50'}`}>
                                        <Activity size={16} /> {selectedEvent.status === 'active' ? '实时监控中' : '等待比赛开始'}
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-6xl font-mono font-bold text-blue-500 tracking-tighter">
                                    {leaderboardData.length}
                                </div>
                                <div className="text-sm text-slate-500 uppercase tracking-widest">参赛选手</div>
                            </div>
                        </div>

                        {/* Grid */}
                        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {leaderboardData.map((item, index) => (
                                    <div 
                                        key={item.id} 
                                        className={`relative bg-slate-800/40 border rounded-xl p-5 flex flex-col justify-between h-40 backdrop-blur-sm transition-all ${
                                            item.deviceStatus === 'bound' 
                                                ? 'border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
                                                : 'border-slate-700/50 opacity-60'
                                        }`}
                                    >
                                        {/* Rank Badge */}
                                        <div className={`absolute top-0 right-0 px-3 py-1 rounded-bl-xl text-sm font-bold ${
                                            index < 3 ? 'bg-yellow-500 text-black' : 'bg-slate-700 text-slate-400'
                                        }`}>
                                            #{index + 1}
                                        </div>

                                        <div>
                                            <div className="text-sm text-slate-400 font-mono mb-1">No.{item.bib}</div>
                                            <div className="font-bold text-lg text-slate-100 truncate">{item.name}</div>
                                            <div className="text-xs text-slate-500 truncate">{item.org}</div>
                                        </div>
                                        
                                        <div className="flex items-end justify-between mt-2">
                                            <div className="text-5xl font-mono font-black text-white tracking-tighter drop-shadow-md">
                                                {item.score}
                                            </div>
                                            {item.deviceStatus === 'bound' && selectedEvent.status === 'active' && (
                                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mb-2"></div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {leaderboardData.length === 0 && (
                                <div className="flex h-64 items-center justify-center text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl">
                                    暂无数据
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-slate-600">
                        请选择赛事
                    </div>
                )}
            </div>
        </div>
    );
};

const EventManagement = ({ 
    events, 
    athletes, 
    onAddEvent, 
    onUpdateEvent, 
    onDeleteEvent,
    onAddAthlete,
    onUpdateAthlete,
    onDeleteAthlete
}: { 
    events: Event[], 
    athletes: Athlete[],
    onAddEvent: (e: Omit<Event, 'id'>) => void,
    onUpdateEvent: (id: string, data: Partial<Event>) => void,
    onDeleteEvent: (id: string) => void,
    onAddAthlete: (a: Omit<Athlete, 'id'>) => void,
    onUpdateAthlete: (id: string, data: Partial<Athlete>) => void,
    onDeleteAthlete: (id: string) => void
}) => {
    const [selectedEventId, setSelectedEventId] = useState<string | null>(events.length > 0 ? events[0].id : null);
    const [isEditingEvent, setIsEditingEvent] = useState(false);
    const [showAddEvent, setShowAddEvent] = useState(false);
    const [showAddAthlete, setShowAddAthlete] = useState(false);
    
    // Form States
    const [eventForm, setEventForm] = useState<Partial<Event>>({});
    const [athleteForm, setAthleteForm] = useState<Partial<Athlete>>({});

    const selectedEvent = events.find(e => e.id === selectedEventId);
    const eventAthletes = athletes.filter(a => a.eventId === selectedEventId);

    // Event Handlers
    const handleSaveEvent = () => {
        if (showAddEvent) {
            if (eventForm.name && eventForm.date) {
                onAddEvent(eventForm as Omit<Event, 'id'>);
                setShowAddEvent(false);
            }
        } else if (isEditingEvent && selectedEventId) {
            onUpdateEvent(selectedEventId, eventForm);
            setIsEditingEvent(false);
        }
        setEventForm({});
    };

    const handleSaveAthlete = () => {
        if (selectedEventId && athleteForm.name) {
            onAddAthlete({ ...athleteForm, eventId: selectedEventId } as Omit<Athlete, 'id'>);
            setShowAddAthlete(false);
            setAthleteForm({});
        }
    };

    return (
        <div className="flex h-full bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Left: Event List */}
            <div className="w-64 border-r border-gray-200 bg-gray-50 flex flex-col">
                <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 className="font-bold text-gray-700">赛事列表</h2>
                    <button 
                        onClick={() => { setShowAddEvent(true); setEventForm({status: 'upcoming'}); }}
                        className="p-1 hover:bg-gray-200 rounded-full text-blue-600">
                        <PlusCircle size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {events.map(e => (
                        <button
                            key={e.id}
                            onClick={() => { setSelectedEventId(e.id); setIsEditingEvent(false); }}
                            className={`w-full text-left p-3 rounded-lg text-sm transition-colors ${
                                selectedEventId === e.id 
                                ? 'bg-white shadow-sm border border-gray-200 text-blue-600 font-medium' 
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                        >
                            <div className="truncate">{e.name}</div>
                            <div className="text-[10px] text-gray-400 mt-1 flex justify-between">
                                <span>{e.date}</span>
                                <span className={`px-1.5 rounded-full ${
                                    e.status === 'active' ? 'bg-green-100 text-green-600' :
                                    e.status === 'completed' ? 'bg-gray-200 text-gray-500' : 'bg-blue-50 text-blue-500'
                                }`}>{e.status === 'active' ? '进行中' : e.status === 'upcoming' ? '未开始' : '已结束'}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Right: Detail & Athletes */}
            <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                {/* Add/Edit Event Modal Overlay */}
                {(showAddEvent || isEditingEvent) && (
                    <div className="absolute inset-0 z-50 bg-white/90 p-8 flex flex-col gap-4 overflow-y-auto">
                        <h3 className="text-xl font-bold text-gray-800">{showAddEvent ? '新建赛事' : '编辑赛事'}</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">赛事名称</label>
                                <input 
                                    type="text" 
                                    className="w-full border p-2 rounded"
                                    value={eventForm.name || (isEditingEvent ? selectedEvent?.name : '') || ''}
                                    onChange={e => setEventForm({...eventForm, name: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
                                <input 
                                    type="date" 
                                    className="w-full border p-2 rounded"
                                    value={eventForm.date || (isEditingEvent ? selectedEvent?.date : '') || ''}
                                    onChange={e => setEventForm({...eventForm, date: e.target.value})}
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">地点</label>
                                <input 
                                    type="text" 
                                    className="w-full border p-2 rounded"
                                    value={eventForm.location || (isEditingEvent ? selectedEvent?.location : '') || ''}
                                    onChange={e => setEventForm({...eventForm, location: e.target.value})}
                                />
                            </div>
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
                                <textarea 
                                    className="w-full border p-2 rounded h-20"
                                    value={eventForm.description || (isEditingEvent ? selectedEvent?.description : '') || ''}
                                    onChange={e => setEventForm({...eventForm, description: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
                                <select 
                                    className="w-full border p-2 rounded"
                                    value={eventForm.status || (isEditingEvent ? selectedEvent?.status : 'upcoming')}
                                    onChange={e => setEventForm({...eventForm, status: e.target.value as any})}
                                >
                                    <option value="upcoming">未开始</option>
                                    <option value="active">进行中</option>
                                    <option value="completed">已结束</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-4">
                            <button 
                                onClick={() => { setShowAddEvent(false); setIsEditingEvent(false); setEventForm({}); }}
                                className="px-4 py-2 border border-gray-300 rounded text-gray-600 hover:bg-gray-50">取消</button>
                            <button 
                                onClick={handleSaveEvent}
                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">保存</button>
                        </div>
                    </div>
                )}

                {selectedEvent ? (
                    <>
                        {/* Detail Header */}
                        <div className="p-6 border-b border-gray-200 flex justify-between items-start bg-white shrink-0">
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h1 className="text-2xl font-bold text-gray-800">{selectedEvent.name}</h1>
                                    <span className={`px-2 py-0.5 text-xs rounded-full border ${
                                        selectedEvent.status === 'active' ? 'bg-green-50 border-green-200 text-green-600' : 'bg-gray-50 border-gray-200 text-gray-500'
                                    }`}>{selectedEvent.status === 'active' ? '进行中' : '状态: ' + selectedEvent.status}</span>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span className="flex items-center gap-1"><Calendar size={14} /> {selectedEvent.date}</span>
                                    <span className="flex items-center gap-1"><Trophy size={14} /> {selectedEvent.location}</span>
                                </div>
                                <p className="text-gray-600 text-sm mt-2">{selectedEvent.description}</p>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => setIsEditingEvent(true)}
                                    className="flex items-center gap-1 px-3 py-2 bg-indigo-50 text-indigo-600 rounded-md text-sm hover:bg-indigo-100">
                                    <Edit size={14} /> 编辑
                                </button>
                                <button 
                                    onClick={() => onDeleteEvent(selectedEvent.id)}
                                    className="flex items-center gap-1 px-3 py-2 bg-red-50 text-red-600 rounded-md text-sm hover:bg-red-100">
                                    <Trash2 size={14} /> 删除
                                </button>
                            </div>
                        </div>

                        {/* Athletes Section */}
                        <div className="flex-1 flex flex-col bg-gray-50 p-6 overflow-hidden">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    <Users size={18} /> 运动员名单 
                                    <span className="bg-gray-200 text-gray-600 text-xs px-2 py-0.5 rounded-full">{eventAthletes.length}</span>
                                </h3>
                                <div className="flex gap-2">
                                     <input 
                                        type="text" 
                                        placeholder="搜索运动员..." 
                                        className="border border-gray-300 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:border-blue-500"
                                    />
                                    <button 
                                        onClick={() => { setShowAddAthlete(true); setAthleteForm({}); }}
                                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">
                                        <Plus size={14} /> 添加运动员
                                    </button>
                                </div>
                            </div>

                            {showAddAthlete && (
                                <div className="bg-white p-4 rounded-lg border border-blue-200 shadow-sm mb-4 animate-in fade-in slide-in-from-top-2">
                                    <h4 className="font-bold text-sm text-gray-700 mb-3">新运动员</h4>
                                    <div className="flex gap-3 items-end">
                                        <div className="flex-1">
                                            <label className="text-xs text-gray-500">姓名</label>
                                            <input type="text" className="w-full border p-1.5 rounded text-sm" placeholder="姓名" value={athleteForm.name || ''} onChange={e => setAthleteForm({...athleteForm, name: e.target.value})} />
                                        </div>
                                        <div className="w-24">
                                            <label className="text-xs text-gray-500">号码布</label>
                                            <input type="text" className="w-full border p-1.5 rounded text-sm" placeholder="号码" value={athleteForm.bib || ''} onChange={e => setAthleteForm({...athleteForm, bib: e.target.value})} />
                                        </div>
                                        <div className="w-24">
                                            <label className="text-xs text-gray-500">性别</label>
                                            <select className="w-full border p-1.5 rounded text-sm" value={athleteForm.gender || 'M'} onChange={e => setAthleteForm({...athleteForm, gender: e.target.value as any})}>
                                                <option value="M">男</option>
                                                <option value="F">女</option>
                                            </select>
                                        </div>
                                        <div className="flex-1">
                                            <label className="text-xs text-gray-500">单位/组织</label>
                                            <input type="text" className="w-full border p-1.5 rounded text-sm" placeholder="单位" value={athleteForm.org || ''} onChange={e => setAthleteForm({...athleteForm, org: e.target.value})} />
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={handleSaveAthlete} className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm">添加</button>
                                            <button onClick={() => setShowAddAthlete(false)} className="px-3 py-1.5 bg-gray-200 text-gray-700 rounded text-sm">取消</button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="bg-white rounded-lg border border-gray-200 shadow-sm flex-1 overflow-hidden flex flex-col">
                                <div className="grid grid-cols-12 bg-gray-50 p-3 border-b border-gray-200 text-xs font-medium text-gray-500">
                                    <div className="col-span-1">号码</div>
                                    <div className="col-span-3">姓名</div>
                                    <div className="col-span-1">性别</div>
                                    <div className="col-span-4">单位</div>
                                    <div className="col-span-2">状态</div>
                                    <div className="col-span-1 text-right">操作</div>
                                </div>
                                <div className="overflow-y-auto flex-1">
                                    {eventAthletes.map(a => (
                                        <div key={a.id} className="grid grid-cols-12 p-3 border-b border-gray-100 items-center text-sm hover:bg-gray-50">
                                            <div className="col-span-1 font-mono text-gray-500">{a.bib || '-'}</div>
                                            <div className="col-span-3 font-medium text-gray-800">{a.name}</div>
                                            <div className="col-span-1 text-gray-500">{a.gender === 'M' ? '男' : '女'}</div>
                                            <div className="col-span-4 text-gray-600">{a.org}</div>
                                            <div className="col-span-2">
                                                <span className="px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-500">已报名</span>
                                            </div>
                                            <div className="col-span-1 flex justify-end gap-2">
                                                <button className="text-gray-400 hover:text-blue-600"><Edit size={14}/></button>
                                                <button onClick={() => onDeleteAthlete(a.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={14}/></button>
                                            </div>
                                        </div>
                                    ))}
                                    {eventAthletes.length === 0 && (
                                        <div className="p-8 text-center text-gray-400 text-sm">暂无运动员数据</div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400 flex-col">
                        <Trophy size={48} className="mb-4 opacity-20" />
                        <p>请选择一个赛事进行管理</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const AdminDashboard = ({ 
    devices, 
    athletes,
    events,
    onEventActions,
    onAthleteActions
}: { 
    devices: Device[],
    athletes: Athlete[],
    events: Event[],
    onEventActions: any,
    onAthleteActions: any
}) => {
    const [activeTab, setActiveTab] = useState<'monitor' | 'events' | 'screen'>('monitor');
    const [filter, setFilter] = useState<'all' | 'bound' | 'offline'>('all');
    
    const onlineCount = devices.filter(d => d.status !== 'offline').length;
    const activeCount = devices.filter(d => d.status === 'bound').length;

    const filteredDevices = devices.filter(d => {
        if (filter === 'all') return true;
        if (filter === 'bound') return d.status === 'bound';
        if (filter === 'offline') return d.status === 'offline';
        return true;
    });

    const getStatusText = (status: DeviceStatus) => {
        switch(status) {
            case 'online': return '在线';
            case 'offline': return '离线';
            case 'bound': return '已绑定';
            case 'submitted': return '已提交';
            default: return status;
        }
    };

    if (activeTab === 'screen') {
        return (
            <div className="flex-1 h-full flex flex-col">
                 <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                            <Monitor size={18} />
                        </div>
                        <h1 className="text-xl font-bold text-gray-800">赛事管理后台</h1>
                        <div className="ml-8 flex bg-gray-100 p-1 rounded-lg">
                            <button onClick={() => setActiveTab('monitor')} className="px-4 py-1.5 text-sm font-medium text-gray-500 rounded-md hover:text-gray-700">设备监控</button>
                            <button onClick={() => setActiveTab('events')} className="px-4 py-1.5 text-sm font-medium text-gray-500 rounded-md hover:text-gray-700">赛事管理</button>
                            <button onClick={() => setActiveTab('screen')} className="px-4 py-1.5 text-sm font-medium bg-white text-indigo-600 shadow-sm rounded-md">大屏监控</button>
                        </div>
                    </div>
                    <button onClick={() => setActiveTab('monitor')} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                </header>
                <BigScreenView events={events} athletes={athletes} devices={devices} />
            </div>
        )
    }

    return (
        <div className="flex-1 h-full bg-gray-50 flex flex-col">
            {/* Admin Header */}
            <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
                        <Monitor size={18} />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">赛事管理后台</h1>
                    
                    {/* Navigation Tabs */}
                    <div className="ml-8 flex bg-gray-100 p-1 rounded-lg">
                        <button 
                            onClick={() => setActiveTab('monitor')}
                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'monitor' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                            设备监控
                        </button>
                        <button 
                            onClick={() => setActiveTab('events')}
                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'events' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                            赛事管理
                        </button>
                         <button 
                            onClick={() => setActiveTab('screen')}
                            className="px-4 py-1.5 text-sm font-medium rounded-md transition-all text-gray-500 hover:text-gray-700">
                            大屏监控
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                        </span>
                        系统在线
                    </div>
                    <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600">
                        <User size={16} />
                    </div>
                </div>
            </header>

            <div className="flex-1 p-6 overflow-y-auto min-h-0">
                {activeTab === 'monitor' ? (
                    <>
                        {/* Stats Row */}
                        <div className="grid grid-cols-4 gap-6 mb-6 shrink-0">
                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                <div className="text-gray-500 text-sm mb-1">在线设备数</div>
                                <div className="text-2xl font-bold text-gray-800">{onlineCount} / {devices.length}</div>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                <div className="text-gray-500 text-sm mb-1">活跃绑定数</div>
                                <div className="text-2xl font-bold text-indigo-600">{activeCount}</div>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                <div className="text-gray-500 text-sm mb-1">进行中赛事</div>
                                <div className="text-2xl font-bold text-gray-800">{events.filter(e => e.status === 'active').length}</div>
                            </div>
                            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
                                <div className="text-gray-500 text-sm mb-1">注册运动员</div>
                                <div className="text-2xl font-bold text-green-600">{athletes.length}</div>
                            </div>
                        </div>

                        {/* Monitor Content */}
                        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col flex-1 min-h-0">
                            <div className="flex justify-between items-center mb-6 shrink-0">
                                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    设备实时监控 <span className="text-gray-400 text-sm font-normal">({filteredDevices.length})</span>
                                </h2>
                                <div className="flex gap-2 text-sm">
                                    <button 
                                        onClick={() => setFilter('all')}
                                        className={`px-3 py-1 rounded-md transition-colors ${filter === 'all' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                        全部
                                    </button>
                                    <button 
                                        onClick={() => setFilter('bound')}
                                        className={`px-3 py-1 rounded-md transition-colors ${filter === 'bound' ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                        已绑定
                                    </button>
                                    <button 
                                        onClick={() => setFilter('offline')}
                                        className={`px-3 py-1 rounded-md transition-colors ${filter === 'offline' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                                        离线
                                    </button>
                                </div>
                            </div>

                            <div className="overflow-y-auto flex-1 pr-2">
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    {filteredDevices.map(d => {
                                        const athlete = athletes.find(a => a.id === d.athleteId);
                                        return (
                                            <div key={d.id} className={`relative p-3 rounded-xl border transition-all duration-300 ${
                                                d.status === 'bound' ? 'border-indigo-200 bg-indigo-50/50' : 'border-gray-200 bg-white'
                                            } hover:shadow-md`}>
                                                {d.status === 'bound' && (
                                                    <div className="absolute top-3 right-3 animate-pulse">
                                                        <Activity size={14} className="text-indigo-500" />
                                                    </div>
                                                )}
                                                
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                                        d.status === 'bound' ? 'bg-indigo-100 text-indigo-600' : 
                                                        d.status === 'online' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                                                    }`}>
                                                        <Bluetooth size={16} />
                                                    </div>
                                                    <div className="overflow-hidden">
                                                        <div className="font-semibold text-gray-800 text-sm truncate">{d.name}</div>
                                                        <div className="text-[10px] text-gray-500 uppercase tracking-wide">{getStatusText(d.status)}</div>
                                                    </div>
                                                </div>

                                                {d.status === 'bound' ? (
                                                    <div className="mt-2">
                                                        <div className="flex justify-between items-end mb-1">
                                                            <div className="text-xs font-medium text-gray-600 truncate max-w-[60%]">{athlete?.name}</div>
                                                            <div className="text-xl font-mono font-bold text-indigo-600">{d.count}</div>
                                                        </div>
                                                        <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                                                            <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${Math.min(d.count / 10, 100)}%` }}></div>
                                                        </div>
                                                        <div className="flex justify-between mt-1.5 text-[10px] text-gray-400">
                                                            <span className="truncate max-w-[50%]">{athlete?.org}</span>
                                                            <span className={`${d.battery < 20 ? 'text-red-500 font-bold' : ''}`}>{d.battery}%</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="mt-2 pt-2 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400">
                                                        <span>{d.status === 'online' ? '待绑定' : '无信号'}</span>
                                                        <span>{d.battery > 0 ? `${d.battery}%` : '-'}</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                                {filteredDevices.length === 0 && (
                                    <div className="text-center py-12 text-gray-400 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                                        未找到符合条件的设备
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                ) : (
                    <EventManagement 
                        events={events}
                        athletes={athletes}
                        onAddEvent={onEventActions.add}
                        onUpdateEvent={onEventActions.update}
                        onDeleteEvent={onEventActions.delete}
                        onAddAthlete={onAthleteActions.add}
                        onUpdateAthlete={onAthleteActions.update}
                        onDeleteAthlete={onAthleteActions.delete}
                    />
                )}
            </div>
        </div>
    );
};

// --- Main App ---

const App = () => {
    const [events, setEvents] = useState<Event[]>(INITIAL_EVENTS);
    const [athletes, setAthletes] = useState<Athlete[]>(INITIAL_ATHLETES);
    
    // Initialize devices using state athletes
    const [devices, setDevices] = useState<Device[]>(() => generateMockDevices(100, INITIAL_ATHLETES));
    
    const [logs, setLogs] = useState<LogEntry[]>([]);
    const logIdCounter = useRef(0);

    const addLog = (source: LogEntry['source'], type: LogEntry['type'], message: string, payload?: any) => {
        const newLog: LogEntry = {
            id: ++logIdCounter.current,
            timestamp: new Date().toLocaleTimeString(),
            source,
            type,
            message,
            payload
        };
        setLogs(prev => [...prev.slice(-49), newLog]);
    };

    // Handlers
    const handleScan = () => {
        addLog('Android', 'BLE', '正在扫描 Mesh 网络...');
        setTimeout(() => {
            addLog('Android', 'BLE', `扫描完成: 发现 ${devices.length} 个设备节点`);
        }, 1000);
    };

    const handleBind = (deviceId: string, athleteId: string) => {
        const athlete = athletes.find(a => a.id === athleteId);
        
        // 1. Android sends bind request
        addLog('Android', 'API', `POST /devices/${deviceId}/bind`, { athlete_id: athleteId });
        
        // 2. Server processes
        setTimeout(() => {
            addLog('Server', 'DB', 'INSERT device_bindings', { device: deviceId, athlete: athlete?.name });
            
            // 3. Server responds and broadcasts
            setDevices(prev => prev.map(d => 
                d.id === deviceId ? { ...d, status: 'bound', athleteId, count: 0 } : d
            ));
            addLog('Server', 'WS', '广播: 绑定变更', { device_id: deviceId, status: 'bound' });
            
            // 4. Admin receives
            setTimeout(() => {
                addLog('Admin', 'WS', '收到绑定更新', { device_id: deviceId });
            }, 200);
        }, 500);
    };

    const handleUnbind = (deviceId: string) => {
        addLog('Android', 'API', `POST /devices/${deviceId}/unbind`);
        
        setTimeout(() => {
            addLog('Server', 'DB', 'UPDATE device_bindings SET active=false');
            
            setDevices(prev => prev.map(d => 
                d.id === deviceId ? { ...d, status: 'online', athleteId: undefined, count: 0 } : d
            ));
            
            addLog('Server', 'WS', '广播: 设备解绑', { device_id: deviceId });
        }, 400);
    };

    const handleSimulateHardware = (deviceId: string, action: 'inc' | 'dec' | 'submit' | 'reset') => {
        const device = devices.find(d => d.id === deviceId);
        if (!device) return;

        // Check if event is active
        if (device.athleteId) {
            const athlete = athletes.find(a => a.id === device.athleteId);
            if (athlete) {
                const event = events.find(e => e.id === athlete.eventId);
                // If bound to an event, and event is NOT active, block counting
                if (event && event.status !== 'active' && action !== 'reset' && action !== 'submit') {
                    addLog('Android', 'BLE', `操作被忽略: 赛事 ${event.name} 非活跃状态`, { action });
                    return;
                }
            }
        }

        if (action === 'submit') {
            addLog('STM32', 'BLE', '按键: 电源 (长按) - 提交');
            addLog('Android', 'BLE', '收到厂商模型消息: 提交');
            
            // Simulate network delay
            setTimeout(() => {
                addLog('Android', 'WS', '发送: 成绩提交', { count: device.count });
                addLog('Server', 'DB', 'INSERT results', { val: device.count });
                
                // Reset device locally after submit for this demo
                // setDevices(prev => prev.map(d => d.id === deviceId ? { ...d, count: 0 } : d)); // optional reset
                addLog('Admin', 'WS', `警报: 设备 ${device.name} 成绩已提交: ${device.count}`);
            }, 300);
            return;
        }

        // Count logic
        let newCount = device.count;
        if (action === 'inc') newCount += 1;
        if (action === 'dec') newCount -= 1;
        if (action === 'reset') newCount = 0;

        addLog('STM32', 'BLE', `按键: ${action.toUpperCase()}`, { val: newCount });
        
        // Optimistic update on Android
        setDevices(prev => prev.map(d => 
            d.id === deviceId ? { ...d, count: newCount } : d
        ));

        // Queue -> WS
        setTimeout(() => {
             addLog('Android', 'WS', '发送: 计数更新', { device_id: deviceId, count: newCount });
             // Server broadcast
             addLog('Server', 'WS', '广播: 计数更新', { device_id: deviceId, count: newCount });
             // Throttle admin logs in high frequency
             if (Math.random() > 0.7) {
                addLog('Admin', 'WS', '更新仪表盘', { device_id: deviceId, count: newCount });
             }
        }, 150); // Fast WS
    };
    
    const handleUpdateEventStatus = (eventId: string, status: 'active' | 'completed') => {
        setEvents(prev => prev.map(e => e.id === eventId ? { ...e, status } : e));
        addLog('Android', 'API', '更新赛事状态', { eventId, status });
        addLog('Server', 'WS', `广播: 赛事 ${status === 'active' ? '开始' : '结束'}`, { eventId });
    };

    // Event CRUD Actions
    const onEventActions = {
        add: (e: Omit<Event, 'id'>) => {
            const newEvent = { ...e, id: `e${Date.now()}` };
            setEvents([...events, newEvent]);
            addLog('Admin', 'API', '创建赛事', newEvent.name);
        },
        update: (id: string, data: Partial<Event>) => {
            setEvents(events.map(e => e.id === id ? { ...e, ...data } : e));
            addLog('Admin', 'API', '更新赛事', { id, ...data });
        },
        delete: (id: string) => {
            setEvents(events.filter(e => e.id !== id));
            // Also delete associated athletes or keep them? For now keep them orphan or delete.
            setAthletes(athletes.filter(a => a.eventId !== id));
            addLog('Admin', 'API', '删除赛事', { id });
        }
    };

    // Athlete CRUD Actions
    const onAthleteActions = {
        add: (a: Omit<Athlete, 'id'>) => {
            const newAthlete = { ...a, id: `a${Date.now()}` };
            setAthletes([...athletes, newAthlete]);
            addLog('Admin', 'API', '添加运动员', newAthlete.name);
        },
        update: (id: string, data: Partial<Athlete>) => {
            setAthletes(athletes.map(a => a.id === id ? { ...a, ...data } : a));
        },
        delete: (id: string) => {
            setAthletes(athletes.filter(a => a.id !== id));
            addLog('Admin', 'API', '删除运动员', { id });
        }
    };

    return (
        <div className="flex h-screen w-full overflow-hidden">
            {/* Left: Android View */}
            <div className="w-[400px] bg-slate-800 flex items-center justify-center p-4 border-r border-slate-700 flex-shrink-0 relative">
                 <div className="absolute top-4 left-4 text-white/50 text-sm font-bold tracking-widest">ANDROID 客户端</div>
                <AndroidSimulator 
                    devices={devices} 
                    athletes={athletes}
                    events={events}
                    onScan={handleScan}
                    onBind={handleBind}
                    onUnbind={handleUnbind}
                    onSimulateHardware={handleSimulateHardware}
                    onUpdateEventStatus={handleUpdateEventStatus}
                />
            </div>

            {/* Middle: Logs (Data Flow) */}
            <div className="w-[300px] bg-slate-900 p-4 border-r border-slate-700 flex flex-col flex-shrink-0">
                <h2 className="text-slate-400 text-xs font-bold mb-4 tracking-widest uppercase">数据流 & 日志</h2>
                <LogViewer logs={logs} />
            </div>

            {/* Right: Admin View */}
            <div className="flex-1 bg-gray-100 relative flex flex-col min-w-0">
                 <div className="absolute top-2 right-4 text-gray-400/50 text-sm font-bold tracking-widest z-10">Web 管理后台</div>
                <AdminDashboard 
                    devices={devices} 
                    athletes={athletes}
                    events={events}
                    onEventActions={onEventActions}
                    onAthleteActions={onAthleteActions}
                />
            </div>
        </div>
    );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);