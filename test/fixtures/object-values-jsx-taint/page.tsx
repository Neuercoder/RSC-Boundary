import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = { item: <span>{value}</span> };
  const method = "values";
  const custom = { values: () => "public", entries: () => "public" };
  return <>
    <Client
      values_literal={Object.values({ item: <span>{value}</span> })}
      values_bracket={Object["values"]({ item: <span>{value}</span> })}
      values_parenthesized={((Object).values)(({ item: <span>{value}</span> }))}
      values_nested={Object.values({ item: [{ child: <span>{value}</span> }] })}
      values_spread={Object.values({ ...{ item: <span>{value}</span> } })}
      values_nestedCall={Object.values({ item: [<span>{value}</span>].values() })}
      values_attribute={Object.values({ item: <span title={value} /> })}
      values_multiple={Object.values({ a: <span>{value}</span>, b: <span>{value}</span> })}
      values_ignoredArgument={Object.values({ item: <span>{value}</span> }, <i>public</i>)}
      values_clean={Object.values({ item: <span>public</span> })}
      values_empty={Object.values({})}
      values_missing={Object.values()}
      values_ignoredOnly={Object.values({}, <span>{value}</span>)}
      values_function={Object.values({ item: () => <span>{value}</span> })}
      values_stored={Object.values(stored)}
      values_array={Object.values([<span>{value}</span>])}
      values_spreadArgument={Object.values(...[{ item: <span>{value}</span> }])}
      values_custom={custom.values({ item: <span>{value}</span> })}
    />
    <Client {...Object.values({ item: <span>{value}</span> })} />
    <Client>{Object.values({ item: <span>{value}</span> })}</Client>
    <Client
      entries_literal={Object.entries({ item: <span>{value}</span> })}
      entries_bracket={Object["entries"]({ item: <span>{value}</span> })}
      entries_parenthesized={((Object).entries)(({ item: <span>{value}</span> }))}
      entries_nested={Object.entries({ item: [{ child: <span>{value}</span> }] })}
      entries_spread={Object.entries({ ...{ item: <span>{value}</span> } })}
      entries_nestedCall={Object.entries({ item: [<span>{value}</span>].values() })}
      entries_attribute={Object.entries({ item: <span title={value} /> })}
      entries_multiple={Object.entries({ a: <span>{value}</span>, b: <span>{value}</span> })}
      entries_ignoredArgument={Object.entries({ item: <span>{value}</span> }, <i>public</i>)}
      entries_clean={Object.entries({ item: <span>public</span> })}
      entries_empty={Object.entries({})}
      entries_missing={Object.entries()}
      entries_ignoredOnly={Object.entries({}, <span>{value}</span>)}
      entries_function={Object.entries({ item: () => <span>{value}</span> })}
      entries_stored={Object.entries(stored)}
      entries_array={Object.entries([<span>{value}</span>])}
      entries_spreadArgument={Object.entries(...[{ item: <span>{value}</span> }])}
      entries_custom={custom.entries({ item: <span>{value}</span> })}
    />
    <Client {...Object.entries({ item: <span>{value}</span> })} />
    <Client>{Object.entries({ item: <span>{value}</span> })}</Client>
    <Client keys={Object.keys({ item: <span>{value}</span> })} dynamic={Object[method]({ item: <span>{value}</span> })} />
  </>;
}
