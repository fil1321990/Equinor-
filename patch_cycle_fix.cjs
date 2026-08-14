const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Fix line 3242 (which was incorrectly replaced)
code = code.replace(
  'Cycle: {displayCycle} Days',
  'Cycle: {plan.total_duration_days || plan.days} Days'
);

// Fix the actual VIP branch cycle display
code = code.replace(
  '                                  Cycle: {plan.total_duration_days || plan.days} Days\n                                </div>\n                              </div>\n                            </div>\n                          </div>\n                        </div>\n                      );\n                    }\n                    if (plan.type === \\\'vip\\\' && plan.name === \\\'EQ Equity exchange project\\\') {',
  '                                  Cycle: {displayCycle} Days\n                                </div>\n                              </div>\n                            </div>\n                          </div>\n                        </div>\n                      );\n                    }\n                    if (plan.type === \\\'vip\\\' && plan.name === \\\'EQ Equity exchange project\\\') {'
);

fs.writeFileSync('src/App.tsx', code);
