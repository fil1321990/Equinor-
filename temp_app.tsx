            
            const totalCanBeCollected = activeInvestments.reduce((sum, inv) => {
              const now = new Date();
              const startDate = new Date(inv.startDate);
              const endDate = new Date(inv.endDate);
              const lastCollected = inv.lastCollectedDate ? new Date(inv.lastCollectedDate) : startDate;
              const msInADay = 1000 * 3600 * 24;
              
              const pName = (inv.planName || '').toLowerCase();
              const isCashDividend = pName.includes('cash deviden') || pName.includes('cash dividend') || pName.includes('cash devidend') || (pName.includes('cash') && pName.includes('devid'));
              const isUser901631 = currentUser?.referralCode === '901631' || currentUser?.id === '245f8fd8-eb5d-4f35-9218-d8a6aafacdd9';
              const isUser880423 = currentUser?.referralCode === '880423' || currentUser?.id === '015cf54d-5adb-4db4-8755-c3db5960aaf9';
              const isUser287030 = currentUser?.referralCode === '287030' || currentUser?.id === 'acd432df-7330-4cbe-94dd-3ea34afaf8db';
              const isUser191779 = currentUser?.referralCode === '191779' || currentUser?.id === 'a8af0867-b2b8-4849-80ad-2d2af26c8b8d';

              let tPlusDays = inv.payout_cycle_days || inv.tPlusDays || 1;
              if (isCashDividend || ((isUser901631 || isUser880423 || isUser287030) && pName.includes('cash'))) {
                tPlusDays = 130;
              }
              if (isUser191779) tPlusDays = 1;

              const msInCycle = msInADay * tPlusDays;
              const currentElapsedMs = Math.max(0, now.getTime() - lastCollected.getTime());
              const timeToCollectMs = Math.min(Math.min(currentElapsedMs, msInCycle), endDate.getTime() - lastCollected.getTime());
              
              const isCycleComplete = currentElapsedMs >= msInCycle || now.getTime() >= endDate.getTime();
              const dailyIncome = getDailyIncome(inv, currentUser, users, investments);
              const profitAccrued = isCycleComplete
                ? (timeToCollectMs / msInADay) * dailyIncome
                : Math.min(dailyIncome, (currentElapsedMs / Math.max(1, msInCycle)) * dailyIncome);
                
              const isFinished = (lastCollected.getTime() + timeToCollectMs) >= endDate.getTime();
              
              return sum + Math.max(0, profitAccrued) + (isFinished ? inv.amount : 0);
            }, 0);

            const filteredInvestments = investments.filter(inv => {
              if (inv.userId !== currentUser?.id) return false;
              const now = new Date();
              const isExpired = inv.status === "completed" || (inv.endDate && now.getTime() >= new Date(inv.endDate).getTime());
              const product = products.find(p => (p.name || '').trim().toLowerCase() === (inv.planName || '').trim().toLowerCase()) as any;
              const pType = (product ? (product.product_type || product.type || "general") : "general").toLowerCase();
              const pName = (inv.planName || product?.name || '').toLowerCase();
              const isVip = (product && (product.is_vip === true || pType === 'vip' || (product.category && product.category.toLowerCase() === 'vip'))) || pName.includes('vip') || pName.includes('eq equity exchange project') || pName.includes('exclusive');
              const isSpecial = pType === "special" || pName.includes('cash deviden') || pName.includes('cash dividend');

              if (orderTab === "expired") return isExpired;
              if (isExpired) return false;
              if (orderTab === "vip") return isVip;
              if (isVip) return false; // VIP products/orders are strictly in VIP section only
              if (orderTab === "special") return isSpecial;
              if (isSpecial) return false;
              return true; // General
            });

            const handleGetAll = async () => {
              let selectedCount = 0;
              let totalAmountCollected = 0;
              
              const idsToCollect: string[] = [];
              for (const inv of activeInvestments) {
                const invNow = new Date();
                const invStart = new Date(inv.startDate);
                const invEnd = new Date(inv.endDate);
                const invLastCollected = inv.lastCollectedDate ? new Date(inv.lastCollectedDate) : invStart;
                
                const invMsInADay = 1000 * 3600 * 24;
                const pName = (inv.planName || '').toLowerCase();
                const isCashDividend = pName.includes('cash deviden') || pName.includes('cash dividend') || pName.includes('cash devidend') || (pName.includes('cash') && pName.includes('devid'));
                const isUser901631 = currentUser?.referralCode === '901631' || currentUser?.id === '245f8fd8-eb5d-4f35-9218-d8a6aafacdd9';
                const isUser880423 = currentUser?.referralCode === '880423' || currentUser?.id === '015cf54d-5adb-4db4-8755-c3db5960aaf9';
                const isUser287030 = currentUser?.referralCode === '287030' || currentUser?.id === 'acd432df-7330-4cbe-94dd-3ea34afaf8db';
                const isUser191779 = currentUser?.referralCode === '191779' || currentUser?.id === 'a8af0867-b2b8-4849-80ad-2d2af26c8b8d';

                let tPlusDays = inv.payout_cycle_days || inv.tPlusDays || 1;
                if (isCashDividend || ((isUser901631 || isUser880423 || isUser287030) && pName.includes('cash'))) {
                  tPlusDays = 130;
                }
                if (isUser191779) tPlusDays = 1;
                const msInCycle = invMsInADay * tPlusDays;
                
                const currentElapsed = Math.max(0, invNow.getTime() - invLastCollected.getTime());
                
                const isCycleComplete = currentElapsed >= msInCycle || invNow >= invEnd;
                if (inv.status === "active" && isCycleComplete) {
                  idsToCollect.push(inv.id);
                  selectedCount++;
                }
              }
              
              if (idsToCollect.length > 0) {
                 const res = await batchCollectEarnings(idsToCollect);
                 if (res && res.success && res.amount) {
                   totalAmountCollected = res.amount;
                 }
              }

              if (selectedCount > 0) {
                setStagedCollections([]);
                setSuccessAnimType("general");
                setSuccessAnimTitle("Added to balance successful");
                setSuccessAnimMessage("All accrued profits collected successfully into your balance.");
                setSuccessAnimAmount(totalAmountCollected);
                setActiveModal("successAnimated");
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 5000);
              } else {
                addNotification("Info", "No new profits to collect.", "info");
              }
            };

            return (
              <div className="flex flex-col h-full absolute inset-0 z-0 bg-gradient-to-b from-[#0A0E2E] to-[#1C0F3F]">
                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none overflow-hidden z-0">
                  <EquinorStar className="w-[60vw] max-w-[300px] text-white absolute" />
                </div>
                <div className="relative z-10 p-4 pt-2 flex flex-col h-full overflow-hidden w-full max-w-7xl mx-auto">
                  {/* Summary Cards outside scroll */}
                  <div className="flex gap-2 mb-1 shrink-0 z-10 w-full mt-0">
                    {/* Left Card */}
                    <div className="flex-1 bg-gradient-to-br from-[#FFB800] to-[#FFA000] rounded-[12px] p-3 text-white shadow-md flex flex-col justify-center min-w-0">
                      <div className="text-[14px] xs:text-[16px] font-black leading-tight mb-1 truncate">
                        ₦{Number(totalInvestmentAmount || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                      </div>
                      <div className="text-[10px] font-medium text-white/90 truncate uppercase tracking-wide">Total Investment</div>
                    </div>
                    {/* Right Card */}
                    <div className="flex-1 bg-gradient-to-br from-[#4DA8FF] to-[#00C9FF] rounded-[12px] p-3 text-white shadow-md flex flex-col justify-center min-w-0">
                      <div className="text-[14px] xs:text-[16px] font-black leading-tight mb-1 truncate">
                        ₦{Number(totalCanBeCollected || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                      </div>
                      <div className="text-[10px] font-medium text-white/90 truncate uppercase tracking-wide">Can be collected</div>
                    </div>
                  </div>

                  {activeInvestments.length > 0 && (
                    <button type="button" 
                      disabled={isProcessing}
                      onClick={async () => {
                        setIsProcessing(true);
                        await handleGetAll();
                        setIsProcessing(false);
                      }}
                      className={`w-full py-2.5 rounded-[12px] font-bold text-[14px] mb-1 shrink-0 z-10 shadow-md transition-transform flex justify-center items-center ${isProcessing ? 'opacity-80 scale-[0.98]' : ''} ${totalCanBeCollected > 0 ? 'bg-[#7B2FFF] text-white active:scale-[0.98]' : 'bg-[#7B2FFF]/50 text-white/80 active:scale-[1]'}`}
                    >
                      {isProcessing ? (
                        <div className="flex items-center gap-2">
                          <div className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
                          </div>
                          <span>Collecting...</span>
                        </div>
                      ) : (
                        'Get All'
                      )}
                    </button>
                  )}
                  {/* Tab Navigation */}
                  <div className="px-1 shrink-0 mb-2 mt-1 w-full">
                    <div className="flex justify-between items-center relative bg-[#1A1E4E]/50 border border-white/10 rounded-full p-1 backdrop-blur-md">
                      {(["general", "vip", "special", "expired"] as const).map((tab, idx) => {
                        const isActive = orderTab === tab;
                        const labels = ["General", "VIP", "Special", "Expired"];
                        return (
                          <button type="button"
                            key={tab}
                            onClick={() => setOrderTab(tab as any)}
                            className={`text-[14px] font-bold py-2 relative w-1/4 text-center transition-colors rounded-full z-10 ${
                              isActive ? "text-white" : "text-white/50 hover:text-white/80"
                            }`}
                          >
                            {labels[idx]}
                            {isActive && (
                              <div className="absolute inset-0 bg-[#6B3CFF] rounded-full -z-10 shadow-sm" />
                            )}
                          </button>
                        );
;                      })}
                    </div>
                  </div>
                  <div className="flex-1 overflow-y-auto w-full pb-32 scrollbar-hide">
                    {filteredInvestments.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center pb-32 mt-20">
                        <EquinorStar className="w-24 h-24 text-white/20 mb-4" />
                      </div>
                    ) : (
                      filteredInvestments.map(inv => {
                        const product = products.find(p => (p.name || '').trim().toLowerCase() === (inv.planName || '').trim().toLowerCase()) as any;
                        const invNow = new Date();
                        const invStart = new Date(inv.startDate);
                        const invEnd = new Date(inv.endDate);
                        const invLastCollected = inv.lastCollectedDate ? new Date(inv.lastCollectedDate) : invStart;
                        const invMsInADay = 1000 * 3600 * 24;

                        const isExpired = invNow >= invEnd || inv.status === 'completed';

                        const pName = (inv.planName || '').toLowerCase();
                        const isCashDividend = pName.includes('cash deviden') || pName.includes('cash dividend') || pName.includes('cash devidend') || (pName.includes('cash') && pName.includes('devid'));
                        const isUser901631 = currentUser?.referralCode === '901631' || currentUser?.id === '245f8fd8-eb5d-4f35-9218-d8a6aafacdd9';
                        const isUser880423 = currentUser?.referralCode === '880423' || currentUser?.id === '015cf54d-5adb-4db4-8755-c3db5960aaf9';
                        const isUser287030 = currentUser?.referralCode === '287030' || currentUser?.id === 'acd432df-7330-4cbe-94dd-3ea34afaf8db';
                        const isUser191779 = currentUser?.referralCode === '191779' || currentUser?.id === 'a8af0867-b2b8-4849-80ad-2d2af26c8b8d';

                        let tPlusDays = inv.payout_cycle_days || inv.tPlusDays || 1;
                        if (isCashDividend || ((isUser901631 || isUser880423 || isUser287030) && pName.includes('cash'))) {
                          tPlusDays = 130;
                        }
                        if (isUser191779) tPlusDays = 1;

                        const maxElapsedCycleMs = Math.min(tPlusDays * invMsInADay, invEnd.getTime() - invLastCollected.getTime());
                        const currentElapsedMs = Math.max(0, invNow.getTime() - invLastCollected.getTime());

                        const msUntilNext = Math.max(0, maxElapsedCycleMs - currentElapsedMs);
                        const daysLeft = Math.floor(msUntilNext / invMsInADay);
                        const hoursLeft = Math.floor((msUntilNext / (1000 * 60 * 60)) % 24);
                        const minutesLeft = Math.floor((msUntilNext / 1000 / 60) % 60);
                        const secondsLeft = Math.floor((msUntilNext / 1000) % 60);

                        const expiryRemainingMs = Math.max(0, invEnd.getTime() - invNow.getTime());
                        const expYears = Math.floor(expiryRemainingMs / (1000 * 60 * 60 * 24 * 365));
                        const expDays = Math.floor((expiryRemainingMs % (1000 * 60 * 60 * 24 * 365)) / (1000 * 60 * 60 * 24));
                        const expHours = Math.floor((expiryRemainingMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                        const expMinutes = Math.floor((expiryRemainingMs % (1000 * 60 * 60)) / (1000 * 60));
                        const expSeconds = Math.floor((expiryRemainingMs % (1000 * 60)) / 1000);

                        const readingElapsedMs = Math.min(currentElapsedMs, maxElapsedCycleMs);
                        const dailyIncome = getDailyIncome(inv, currentUser, users, investments);
                        let cycleDays = inv.total_duration_days || Math.round((invEnd.getTime() - invStart.getTime()) / (1000 * 3600 * 24));
                        let totalIncome = dailyIncome * cycleDays;
                        if (inv.planName && inv.planName.toLowerCase() === "vip member exclusive project") {
                          let effVipIdx = currentUser ? Math.max(currentUser.vipLevelIndex || 0, 1) : 1;
                          let userLevelName = VIP_LEVELS[effVipIdx]?.name || "VIP1";
                          
                          const tier = VIP_MEMBER_EXCLUSIVE_TIERS[userLevelName];
                          if (tier) {
                            totalIncome = tier.totalRevenue;
                            if (tier.dailyIncome > 0) cycleDays = tier.totalRevenue / tier.dailyIncome;
                          }
                        } else if (inv.planName && inv.planName.toLowerCase() === "eq equity exchange project") {
                          let userLevelName = currentUser ? (VIP_LEVELS[currentUser.vipLevelIndex || 0]?.name || "VIP0") : "VIP0";
                          
                          const tier = EQUITY_EXCHANGE_TIERS[userLevelName] || { get24h: 0 };
                          cycleDays = 1;
                          totalIncome = tier.get24h;
                        }

                        const timeToCollectMs = Math.min(Math.min(currentElapsedMs, maxElapsedCycleMs), invEnd.getTime() - invLastCollected.getTime());
                        const isCycleComplete = currentElapsedMs >= maxElapsedCycleMs || invNow >= invEnd;
                        const canCollect = inv.status === 'active' && isCycleComplete;
                        const profitAccrued = isCycleComplete 
                          ? dailyIncome 
                          : Math.min(dailyIncome, (currentElapsedMs / Math.max(1, maxElapsedCycleMs)) * dailyIncome);

                        return (
                          
<div key={inv.id} className="relative bg-[#F8F9FF] rounded-[16px] mb-3 shadow-sm p-3 w-full">
  {/* 1. Full-width hero image */}
  <div className="w-full h-[120px] rounded-[10px] overflow-hidden mb-2 bg-slate-800">
    {product?.imageUrl ? (
      <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
