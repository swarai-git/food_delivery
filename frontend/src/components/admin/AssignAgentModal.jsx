
import { X, Bike, CheckCircle2 } from "lucide-react";
import Button from "../common/Button";
import { useAvailableAgents, useAssignAgent } from "../../hooks/useDelivery";
import { PageSpinner } from "../common/Spinner";

const AssignAgentModal = ({ orderId, onClose }) => {
  const { data: agents, isLoading } = useAvailableAgents();
  const { mutate: assign, isPending: isAssigning } = useAssignAgent();

  const handleAssign = (agentId) => {
    assign(
      { orderId, agentId },
      { onSuccess: onClose }
    );
  };

  const VEHICLE_EMOJI = {
    MOTORCYCLE,
    SCOOTER,
    BICYCLE,
    CAR,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">Assign Delivery Agent</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Agent list */}
        <div className="p-5 space-y-3 max-h-96 overflow-y-auto">
          {isLoading ? (
            <PageSpinner />
          ) : !agents || agents.length === 0 ? (
            <div className="text-center py-8">
              <Bike className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 font-medium">No agents available</p>
              <p className="text-sm text-gray-400 mt-1">All agents are currently busy</p>
            </div>
          ) : (
            agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl">
                    {VEHICLE_EMOJI[agent.vehicleType] ?? "🛵"}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      {agent.user?.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {agent.vehicleNumber} · {agent.vehicleType}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="text-[10px] text-green-600 font-medium">Available</span>
                    </div>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  loading={isAssigning}
                  onClick={() => handleAssign(agent.id)}
                >
                  Assign
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AssignAgentModal;
