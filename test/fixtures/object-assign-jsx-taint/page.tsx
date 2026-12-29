import Client from "./Client";

export default function Page() {
  const value = process.env.PRIVATE_VALUE;
  const stored = { child: <span>{value}</span> };
  const method = "assign";
  const custom = { assign: () => ({}) };
  return <>
    <Client
      target={Object.assign({ child: <span>{value}</span> })}
      source={Object.assign({}, { child: <span>{value}</span> })}
      laterSource={Object.assign({}, {}, { child: <span>{value}</span> })}
      bracket={Object["assign"]({}, { child: <span>{value}</span> })}
      parenthesized={((Object).assign)(({}), ({ child: <span>{value}</span> }))}
      nested={Object.assign({}, { child: [ { item: <span>{value}</span> } ] })}
      nestedCall={Object.assign({}, { child: Object.values({ item: <span>{value}</span> }) })}
      literalSpread={Object.assign({}, { ...{ child: <span>{value}</span> } })}
      attribute={Object.assign({}, { child: <span title={value} /> })}
      multiple={Object.assign({ a: <span>{value}</span> }, { b: <i>{value}</i> })}
      overwritten={Object.assign({ child: <span>{value}</span> }, { child: "public" })}
      afterSpread={Object.assign({}, ...[{}], { child: <span>{value}</span> })}
      publicValue={Object.assign({}, { child: <span>public</span> })}
      callback={Object.assign({}, { child: () => <span>{value}</span> })}
      methodValue={Object.assign({}, { child() { return <span>{value}</span>; } })}
      stored={Object.assign({}, stored)}
      storedTarget={Object.assign(stored, { child: <span>{value}</span> })}
      dynamic={Object[method]({}, { child: <span>{value}</span> })}
      custom={custom.assign({}, { child: <span>{value}</span> })}
      spreadTarget={Object.assign(...[{}], { child: <span>{value}</span> })}
      spreadSource={Object.assign({}, ...[{ child: <span>{value}</span> }])}
      arraySource={Object.assign({}, [<span>{value}</span>])}
      arrayTarget={Object.assign([], { child: <span>{value}</span> })}
      nullTarget={Object.assign(null, { child: <span>{value}</span> })}
      missing={Object.assign()}
    />
    <Client {...Object.assign({}, { child: <span>{value}</span> })} />
    <Client>{Object.assign({}, { child: <span>{value}</span> })}</Client>
    <div>{Object.assign({}, { child: <span>{value}</span> })}</div>
  </>;
}
